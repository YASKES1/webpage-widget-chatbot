import { GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { AIMessage, BaseMessage, HumanMessage } from "@langchain/core/messages";
import{
    ChatPromptTemplate,
    MessagesPlaceholder
} from "@langchain/core/prompts"
import {StateGraph, Annotation, messagesStateReducer} from "@langchain/langgraph"
import { tool } from "@langchain/core/tools"
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";
import { MongoDBAtlasVectorSearch } from "@langchain/mongodb";
import { MongoClient } from "mongodb";
import {z} from "zod"
import "dotenc/config"
import { CONNREFUSED } from "dns";
import { fi } from "zod/v4/locales";


async function retryWithBackoff<T> (
    fn: () => Promise<T>,
    maxRetries = 3
): Promise<T> {
    for (let attempt = 1;attempt <= maxRetries; attempt++){
        try{
            return await fn()
        }catch (error){
            if ((error as {status: number}).status === 429 && attempt < maxRetries){
                const delay = Math.min(1000* Math.pow(2, attempt), 30000)
                console.error(`Rate limit hit. Retrying in ${delay/1000} seconds...`)
                await new Promise(resolve => setTimeout(resolve, delay))
                continue
            }
            throw error
            
        }
    }
    throw new Error("Max retries exceeded")
}


export async function callAgent(client: MongoClient, query: string, thread_id: string) {
    try{
        const dbName = "inventory_database"
        const db = client.db(dbName)
        const collection = db.collection("items")

        const GraphState = Annotation.Root({
            messages: Annotation<BaseMessage[]>({
                reducer: (x, y) => x.concat(y),
            })
        })

        const itemLookupTool = tool(
            async ({ query, n = 10} : {query:string, n?: number}) => {
                try{
                    console.log("Item lookup tool called with query:", query)
                    const totalCount = await collection.countDocuments()
                    console.log(`Total documents in collection: ${totalCount}`)
                    
                    if (totalCount === 0) {
                        console.log('Collection is empty')
                        return JSON.stringify({
                            error: "No items found in inventory",
                            message: "The inventory database appears to be empty",
                            count: 0
                        })
                    }
                    const sampleDocs = await collection.find({}).limit(3).toArray()
                    console.log("Sample documants:", sampleDocs)
                    const dbCondig = {
                            collection: collection,
                            indexName: "vactor_index",
                            textKey: "embedding_text",
                            embeddingKey: "embedding"
                    }
                    const vectorStore = new MongoDBAtlasVectorSearch(
                        new GoogleGenerativeAIEmbeddings({
                            apiKey: process.env.GOOGLE_API_KEY,
                            model: "text-embedding-004"
                        }),
                        dbCondig
                    )
                    console.log("Perfoming vector search...")
                    const results = await vectorStore.similaritySearchWithScore(query, n)
                    console.log(`Vector search returned ${results.length} results`)
                
                    if (results.length === 0) {
                        console.log("Vector search returned no results, trying text search...")
                        const textResults = await collection.find({
                            $or: [
                            {item_name:  {$regex: query, $options: 'i'}},
                            { item_description: { $regex: query, $options: 'i'}},
                            { categories: { $regex: query, $options: 'i'}},
                            {embedding_text: { $regex: query, $options: 'i'}}
                            ]
                        }).limit(n).toArray()
                            
                         console.log(`Text search returned ${textResults.length} results`)
                             
                         return JSON.stringify({
                            results: textResults,
                            searchType: "text",
                            query: query,
                            count: textResults.length
                         })
                    }

                    return JSON.stringify({
                        results: results,
                        searchType: "vector",
                        query: query,
                        count: results.length
                    })                    
                }catch(error: unknown){
                    console.error(error)
                    const e = error as Error
                    console.error("Error details:",{
                        message: e.message,
                        stack: e.stack,
                        name: e.name
                    })
                    return JSON.stringify({
                        error: "Failed to search inventory",
                        details: e.message,
                        query: query
                    })
                }
            },
            {
                name: "item_lookup",
                description: "Gathers furniture item details from the invemtory database ",
                schema: z.object({
                    query: z.string().describe("The search query"),
                    n: z.number().optional().default(10).describe("Number of results to return")          
                })
            }
        )

        const tools = [itemLookupTool]
        const toolNode = new ToolNode<typeof GraphState.State>(tools)
        const model = new ChatGoogleGenerativeAI({
            model: "gemini-1.5-flash",
            temperature: 0,
            maxRetries: 0,
            apiKey: process.env.GOOGLE_API_KEY,
        }).bindTools(tools)

        function shouldContinue(state: typeof GraphState.State) {
            const messages = state.messages
            const lastMessage = messages[messages.length - 1] as AIMessage

            if (lastMessage.tool_calls?.length) {
                return "tools"
            }
            return "__end__"
        }

        async function callModel(state: typeof GraphState.State) {
            return retryWithBackoff(async() => {
                const prompt = ChatPromptTemplate.fromMessages([
                    [
                    "system",
                    `You are a helpful E-commerce chatbot Agent for a durniture store.
                    
                    IMPORTANT: you have access to item_lookup tool that searches the furniture inventory database. 
                    ALWAYS use this tool when customer ask about furniture items, even if the tool returns error or empty results.

                    When using tool_lookup tool:
                    - If it results, provide helpful details about furniture items
                    - If it returns an error or no results, acknowledge this and offer to help in other ways
                    i If the database appears to be empty, let the customer know that inventory might be being updated

                    Current time: {time}
                    `
                ],
                new MessagesPlaceholder("messages"), 

                ])

                const formattedPrompt = await prompt.formatMessages({
                    time: new Date().toISOString(),
                    messages: state.messages,
                })

                const result = await model.invoke(formattedPrompt)
                return { messages: [result]}

            })
        }

        const workflow = new StateGraph(GraphState)
        .addNode("agent", callModel)
        .addNode("tools", toolNode)
        .addEdge("__start__", 'agent')
        .addConditionalEdges("agent", shouldContinue)
        .addEdge("tools", "agent")
         
         const checkpointer = new MongoDBSaver({client, dbName})
         const app = workflow.compile({checkpointer})
         const finalState = await app.invoke({
            messages:[new HumanMessage(query)]
         },{
            recursionLimit: 15,
            configurable: {thread_id: thread_id}        
         })

         const response = finalState.messages[finalState.messages.length - 1].content
        console.log("Agent response:", response)
        return response


    }catch (error: unknown) {
        console.error(error)
        const e = error as Error
        if ((error as {status: number}).status === 429) {
            throw new Error("Service exceed rate limits. Please try in a minute")
        } else if ((error as {status: number}).status === 401) {
            throw new Error("Aithentication failed. Check API configuration")
        } else{
            throw new Error(`Agent failed: ${e.message}`)
        }

    }
}