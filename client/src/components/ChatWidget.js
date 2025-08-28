import React, {userState, useEffect, useRef, useState, use} from 'react'
import {FaRobot, FaPaperPlane, FaTimes, FaCommentDots} from 'react-icons/fa'


const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState([])
    const [inputValue, SetInputValue] = useState('')
    const [threadId, setThreadId] = useState(null)
    const messagesEndRef = useRef(null)

    useEffect(() => {
        if (isOpen && messages.length === 0) {
            const initialMessages = [
                {
                    text: "Hello I'm your shoopping assistant. how can i help you?",
                    isAgent: true
                }
            ]
            setMessages(initialMessages)
        }
    }, [isOpen, messages.length])

    useEffect(() => {
        messagesEndRef.current?.scrollInfoView({behavior: 'smooth'})
    }, [messages])

    const toggleChat = () => {
        setIsOpen(!isOpen)
    }

    const handleInputChange = (e) => {
        SetInputValue(e.target.value)
    }

    console.log(messages)

    const handleMessage = async (e) => {
        e.preventDefault()
        console.log(inputValue)

        const message ={
            text: inputValue,
            isAgent: false
        }

        setMessages(prevMessages => [...prevMessages, message])
    }




    return(
         <div className={`chat-widget-container ${isOpen ? 'open' : ''}`}>
            {isOpen ?(
                <>
                    <div className="chat-header">
                        <div className="chat-title">
                            <FaRobot/>
                            <h3>Shop Assistant</h3>

                        </div>
                        <button className="close-button" onClick={toggleChat}>
                            <FaTimes/>
                        </button>
                    </div>

                    <div calssName="chat-messages">
                        {messages.map((message, index) => (
                            <div key={index}>
                                <div className={`message ${message.isAgent ? 'message-bot' : 'message-user'}`}></div>
                                    {message.text}
                            </div>
                        ))}

                        <div ref={messagesEndRef}/>
                    </div>

                    <form className='chat-input-container' onSubmit={handleMessage}>
                        <input
                        type='text'
                        className='message-input'
                        placeholder='Type your message...'
                        value={inputValue}
                        onChange={handleInputChange}
                        />
                        <button
                        type='submit'
                        className='send-button'
                        disabled={inputValue.trim() === ""}
                        >
                            <FaPaperPlane size={16}/>
                        </button>
                    </form>

                </>

            ) : (
                <button className="chat-button" onClick={toggleChat}>
                    <FaCommentDots/>
                </button>
            )}
        </div>

         
    )
        
}

export default ChatWidget