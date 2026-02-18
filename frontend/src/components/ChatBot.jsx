import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import './ChatBot.css';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! 👋 I'm your shopping assistant. How can I help you today?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const [assistantShown, setAssistantShown] = useState(false);

  // Detect new user and auto-assist
  useEffect(() => {
    const hasVisited = localStorage.getItem('egMarketplace_visited');
    
    if (!hasVisited) {
      setIsNewUser(true);
      // Auto-open chatbot for new users after 1.5 seconds
      const timer = setTimeout(() => {
        setIsOpen(true);
        setAssistantShown(true);
        // Show welcome guide message
        const welcomeMessage = {
          id: 2,
          text: "✨ Welcome to EG Marketplace! First time here? Let me show you around:\n\n🛍️ Browse Products - Explore our wide selection\n🛒 Add to Cart - Build your order\n💳 Secure Payment - Pay safely with Stripe\n📦 Fast Shipping - Delivery in 3-5 days\n❓ Questions? Just ask me anything!",
          sender: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, welcomeMessage]);
      }, 1500);
      
      return () => clearTimeout(timer);
    }
  }, []);

  // Mark user as visited
  useEffect(() => {
    if (isOpen && !localStorage.getItem('egMarketplace_visited')) {
      localStorage.setItem('egMarketplace_visited', 'true');
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const suggestProducts = async (query) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products`);
      const products = response.data;
      
      // Filter products based on query
      const filtered = products.filter(p =>
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 3);
      
      return filtered;
    } catch (error) {
      console.error('Error fetching products:', error);
      return [];
    }
  };

  const getBotResponse = async (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    let response = '';
    let products = [];

    // Check for different intents
    if (
      lowerMessage.includes('guide') ||
      lowerMessage.includes('how do i start') ||
      lowerMessage.includes('get started') ||
      lowerMessage.includes('tutorial')
    ) {
      response = "📖 Great! Here's how to get started:\n\n1️⃣ Browse Products - Click 'Products' to see all items\n2️⃣ Add to Cart - Click 'Add to Cart' on any product\n3️⃣ Proceed to Checkout - Review your cart & items\n4️⃣ Secure Payment - Complete payment with Stripe\n5️⃣ Track Order - View order status in Order History\n\nNeed help with anything specific?";
    } else if (
      lowerMessage.includes('suggest') ||
      lowerMessage.includes('recommend') ||
      lowerMessage.includes('product') ||
      lowerMessage.includes('what should i buy')
    ) {
      response = '🛍️ Let me find some great products for you...';
      products = await suggestProducts(userMessage);
      
      if (products.length === 0) {
        response = "I couldn't find specific products matching that description. Would you like me to show you popular items instead?";
      }
    } else if (
      lowerMessage.includes('hello') ||
      lowerMessage.includes('hi') ||
      lowerMessage.includes('hey')
    ) {
      response = "Hello! 👋 Welcome to our marketplace. I can help you find products, answer questions about shipping, returns, and more. What are you looking for today?";
    } else if (
      lowerMessage.includes('shipping') ||
      lowerMessage.includes('delivery') ||
      lowerMessage.includes('how long')
    ) {
      response = "📦 We offer fast shipping! Most orders are delivered within 3-5 business days. You can track your order in the Order History section.";
    } else if (
      lowerMessage.includes('return') ||
      lowerMessage.includes('refund') ||
      lowerMessage.includes('exchange')
    ) {
      response = "↩️ We have a 30-day return policy on most items. Contact our support team through the Dispute Center if you need to return an order.";
    } else if (
      lowerMessage.includes('payment') ||
      lowerMessage.includes('secure') ||
      lowerMessage.includes('stripe')
    ) {
      response = "💳 We accept secure payments via Stripe. Your payment information is encrypted and safe with us.";
    } else if (
      lowerMessage.includes('help') ||
      lowerMessage.includes('support') ||
      lowerMessage.includes('contact')
    ) {
      response = "📞 I'm here to help! You can:\n• Browse products by category\n• Check your order history\n• Visit our Contact Us page\n• Use the Dispute Center for order issues";
    } else if (
      lowerMessage.includes('category') ||
      lowerMessage.includes('categories') ||
      lowerMessage.includes('browse')
    ) {
      response = "🏷️ We have products across various categories. You can browse all products by clicking on the 'Products' menu or tell me what category you're interested in!";
    } else if (
      lowerMessage.includes('account') ||
      lowerMessage.includes('register') ||
      lowerMessage.includes('sign up')
    ) {
      response = "👤 To create an account:\n1. Click 'Register' in the navigation bar\n2. Enter your email and password\n3. Verify your account\n4. Start shopping!\n\nAlready have an account? Click 'Login'";
    } else if (
      lowerMessage.includes('vendor') ||
      lowerMessage.includes('sell') ||
      lowerMessage.includes('shop')
    ) {
      response = "🏪 Want to sell on our platform? Great!\n• Click 'Vendor' to get started\n• Complete onboarding process\n• Create your shop\n• List your products\n\nWe'll guide you through each step!";
    } else if (lowerMessage.trim() === '' || lowerMessage.trim() === '?') {
      response = "I'm not sure what you're looking for. Try asking me:\n• 'Get started' or 'How do I start?'\n• 'Suggest products'\n• 'How does shipping work?'\n• 'What's your return policy?'\n• 'Show me electronics'";
    } else {
      // Default product search
      response = "🔍 Let me search for that...";
      products = await suggestProducts(userMessage);
      
      if (products.length === 0) {
        response = `I couldn't find products matching "${userMessage}". Try:\n• 'Suggest products for gifts'\n• 'Show me affordable items'\n• Or visit the Products page to browse!`;
      }
    }

    return { response, products };
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Get bot response
      const { response, products } = await getBotResponse(inputValue);
      
      const botMessage = {
        id: messages.length + 2,
        text: response,
        sender: 'bot',
        timestamp: new Date(),
        products: products.length > 0 ? products : null
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error in chatbot:', error);
      const errorMessage = {
        id: messages.length + 2,
        text: "Sorry, I encountered an error. Please try again!",
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProductClick = (productId) => {
    window.location.href = `/products/${productId}`;
  };

  const handleQuickReply = (message) => {
    setInputValue(message);
    // Simulate sending after setting input
    setTimeout(() => {
      const event = new Event('submit', { bubbles: true });
      document.querySelector('.chatbot-input-form')?.dispatchEvent(event);
    }, 100);
  };

  return (
    <div className="chatbot-container">
      {/* Chat Window */}
      <div className={`chatbot-window ${isOpen ? 'open' : ''}`}>
        <div className={`chatbot-header ${isNewUser && assistantShown ? 'new-user-mode' : ''}`}>
          <div className="header-content">
            <h3>🤖 Shopping Assistant</h3>
            {isNewUser && assistantShown && <span className="new-user-badge">✨ New</span>}
          </div>
          <button 
            className="close-btn" 
            onClick={() => setIsOpen(false)}
          >
            ✕
          </button>
        </div>

        <div className="chatbot-messages">
          {messages.map((message, index) => (
            <div key={message.id}>
              <div className={`message ${message.sender}`}>
                <div className="message-content">
                  <p>{message.text}</p>
                  
                  {/* Display suggested products */}
                  {message.products && message.products.length > 0 && (
                    <div className="suggested-products">
                      {message.products.map(product => (
                        <div 
                          key={product._id} 
                          className="product-card-small"
                          onClick={() => handleProductClick(product._id)}
                        >
                          <img 
                            src={product.imageUrl} 
                            alt={product.title}
                            onError={(e) => e.target.src = 'https://via.placeholder.com/150'}
                          />
                          <div className="product-info">
                            <h4>{product.title}</h4>
                            <p className="price">${product.price}</p>
                            <button className="view-btn">View →</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <span className="timestamp">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {/* Show quick replies for new users after welcome message */}
              {isNewUser && index === 1 && (
                <div className="quick-replies">
                  <button 
                    className="quick-reply-btn"
                    onClick={() => handleQuickReply('Get started')}
                  >
                    🚀 Get Started
                  </button>
                  <button 
                    className="quick-reply-btn"
                    onClick={() => handleQuickReply('Suggest products')}
                  >
                    🛍️ Show Products
                  </button>
                  <button 
                    className="quick-reply-btn"
                    onClick={() => handleQuickReply('How does shipping work?')}
                  >
                    📦 Shipping Info
                  </button>
                  <button 
                    className="quick-reply-btn"
                    onClick={() => handleQuickReply('How do I register?')}
                  >
                    👤 Create Account
                  </button>
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="message bot">
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="chatbot-input-form" onSubmit={handleSendMessage}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask me anything..."
            disabled={isLoading}
          />
          <button type="submit" disabled={isLoading || !inputValue.trim()}>
            ➤
          </button>
        </form>
      </div>

      {/* Chat Toggle Button */}
      <button 
        className={`chatbot-toggle ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Chat with our assistant"
      >
        {isOpen ? '✕' : '💬'}
      </button>
    </div>
  );
};

export default ChatBot;
