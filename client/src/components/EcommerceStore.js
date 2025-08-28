import {FaSearch, FaShoppingCart, FaUser, FaHeart} from 'react-icons/fa'
import ChatWidget from "./ChatWidget"


const EcommerceStore = () => {
    <>
        <header className="header">
            <div className="contariner">
                <div className="top-bar">
                    <div className="logo">ShopSmart</div>
                    <div className="searc-bar">
                        <input type="text" placeholder="Search for products..."/>
                        <button>
                            <FaSearch/>
                        </button>
                    </div>

                    <div className="nav-icons">
                        <a href="#account">
                            <FaUser size={20} />
                        </a>
                        <a href="#wishlist">
                            <FaHeart size={20} />
                            <span className="badge">{3}</span>    
                        </a>
                        
                        <a hraf="#cart">
                            <FaShoppingCart size={20} />
                            <span className="badge">{2}</span>
                        </a>
                    </div>

                </div>

                <nav className="nav-bar">
                    <ul>
                        <li><a href="#" className="active">Home</a></li>
                        <li><a href="#">Electronics</a></li>
                        <li><a href="#">Clothing</a></li>
                        <li><a href="#">Home & Kitchen</a></li>
                        <li><a href="#">Beauty</a></li>
                        <li><a href="#">Sports</a></li>
                        <li><a href="#">Deals</a></li>
                    </ul>
                    
                </nav>
            
            </div> 
  
        </header>

        <main>
            <div className="hero">
                <h1>Summer Sale is live!</h1>
                <p>Get up to 50% off on selected items. Limited time offer.</p>
                <button>Shop Now</button>
            </div>
        </main>


        <footer>
            <div className="footer">
                <div className="container">
                    <div className="footer-content">
                        <div className="footer-column">
                            <h3>Shop</h3>
                            <ul>
                                <li><a href="#">Electronics</a></li>
                                <li><a href="#">Clothing</a></li>
                                <li><a href="#">Home & Kitchen</a></li>
                                <li><a href="#">Beauty</a></li>
                                <li><a href="#">Sports</a></li>
                            </ul>
                        </div>
                         <div className="footer-column">
                            <h3>Customer Service</h3>
                            <ul>
                                <li><a href="#">Contact us</a></li>
                                <li><a href="#">FAQs</a></li>
                                <li><a href="#">Shipping policy</a></li>
                                <li><a href="#">Returns</a></li>
                                <li><a href="#">Order trackings</a></li>
                            </ul>
                        </div>
                         <div className="footer-column">
                            <h3>About us</h3>
                            <ul>
                                <li><a href="#">Our story</a></li>
                                <li><a href="#">Blog</a></li>
                                <li><a href="#">Carreers</a></li>
                                <li><a href="#">Press</a></li>
                                <li><a href="#">Sustainability</a></li>
                            </ul>
                        </div>
                         <div className="footer-column">
                            <h3>Connect with us</h3>
                            <ul>
                                <li><a href="#">Facebook</a></li>
                                <li><a href="#">Instagram</a></li>
                                <li><a href="#">twitter</a></li>
                                <li><a href="#">pinterest</a></li>
                                <li><a href="#">YouTube</a></li>
                            </ul>
                        </div>
                    </div>

                    <div className='copyright'>
                        &copy {new Date().getFullYear()} ShopSmart. All rights reserved.
                    </div>
                </div>
            </div>
        </footer>

        <ChatWidget/>
    
    
    </>


}

export default EcommerceStore