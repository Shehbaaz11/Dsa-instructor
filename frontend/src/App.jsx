import { useState, useEffect } from "react";
import axios from "axios";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { 
      id: 1, 
      title: "Binary Search Explanation", 
      date: "2 hours ago",
      messages: [
        { role: "user", text: "Can you explain binary search algorithm?" },
        { role: "ai", text: "Binary search is an efficient algorithm for finding an item from a sorted list of items. It works by repeatedly dividing in half the portion of the list that could contain the item, until you've narrowed down the possible locations to just one." }
      ]
    },
    { 
      id: 2, 
      title: "Time Complexity Questions", 
      date: "Yesterday",
      messages: [
        { role: "user", text: "What is time complexity of bubble sort?" },
        { role: "ai", text: "Bubble sort has a worst-case and average time complexity of O(n²), where n is the number of items being sorted." }
      ]
    },
    { 
      id: 3, 
      title: "Graph Traversal Algorithms", 
      date: "3 days ago",
      messages: [
        { role: "user", text: "Explain BFS and DFS algorithms" },
        { role: "ai", text: "BFS (Breadth-First Search) and DFS (Depth-First Search) are two fundamental graph traversal algorithms. BFS explores all neighbors at the present depth before moving on to nodes at the next depth level, while DFS explores as far as possible along each branch before backtracking." }
      ]
    },
  ]);
  const [activeChat, setActiveChat] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Set the first chat as active when component mounts
  useEffect(() => {
    if (chatHistory.length > 0 && !activeChat) {
      setActiveChat(chatHistory[0].id);
      setMessages(chatHistory[0].messages);
    }
  }, [chatHistory]);

  async function sendMessage(e) {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message 
    const newMessages = [...messages, { role: "user", text: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      // Call backend API
      const res = await axios.post("https://dsa-instructor-vyhp.onrender.com/api/chat", { message: input });
      console.log(res);
      const reply = res.data.reply;

      const updatedMessages = [...newMessages, { role: "ai", text: reply }];
      setMessages(updatedMessages);
      
      // If this is a new chat, add it to history
      if (!activeChat) {
        const newChat = {
          id: Date.now(),
          title: input.length > 30 ? input.substring(0, 30) + "..." : input,
          date: "Just now",
          messages: updatedMessages
        };
        setChatHistory([newChat, ...chatHistory]);
        setActiveChat(newChat.id);
      } else {
        // Update existing chat in history
        const updatedHistory = chatHistory.map(chat => 
          chat.id === activeChat 
            ? {...chat, messages: updatedMessages, date: "Just now"} 
            : chat
        );
        setChatHistory(updatedHistory);
      }
    } catch (err) {
      const errorMessages = [...newMessages, { role: "ai", text: "Error: " + err.message }];
      setMessages(errorMessages);
      
      // Update history with error message
      if (activeChat) {
        const updatedHistory = chatHistory.map(chat => 
          chat.id === activeChat 
            ? {...chat, messages: errorMessages, date: "Just now"} 
            : chat
        );
        setChatHistory(updatedHistory);
      }
    } finally {
      setLoading(false);
    }
  }

  const startNewChat = () => {
    setMessages([]);
    setActiveChat(null);
    setInput("");
  };

  const selectChat = (chatId) => {
    const selectedChat = chatHistory.find(chat => chat.id === chatId);
    if (selectedChat) {
      setActiveChat(chatId);
      setMessages(selectedChat.messages);
    }
  };

  return (
    <div style={{ 
      minHeight: "100vh",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      backgroundColor: "#121826",
      color: "#e2e8f0",
      display: "flex"
    }}>
      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? "280px" : "0",
        backgroundColor: "#0c1120",
        height: "100vh",
        borderRight: "1px solid #2d3749",
        overflow: "hidden",
        transition: "width 0.3s ease",
        flexShrink: 0,
        position: "relative"
      }}>
        <div style={{ padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ 
            margin: 0, 
            fontSize: "1.2rem",
            background: "linear-gradient(to right, #7e6fff, #00d4ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontWeight: 700
          }}>
            DSA Instructor
          </h2>
          <button 
            onClick={() => setSidebarOpen(false)}
            style={{ 
              background: "none", 
              border: "none", 
              color: "#94a3b8", 
              cursor: "pointer",
              fontSize: "1.2rem"
            }}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <button 
          onClick={startNewChat}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            width: "calc(100% - 40px)",
            margin: "0 20px",
            padding: "12px 16px",
            borderRadius: "8px",
            border: "1px solid #2d3749",
            background: "linear-gradient(135deg, #7e6fff, #6a5af9)",
            color: "white",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: "0.9rem"
          }}
        >
          <i className="fas fa-plus"></i>
          New Chat
        </button>
        
        <div style={{ padding: "20px", paddingTop: "10px" }}>
          <h3 style={{ 
            fontSize: "0.9rem", 
            color: "#94a3b8", 
            margin: "20px 0 10px",
            textTransform: "uppercase",
            letterSpacing: "1px"
          }}>
            Recent Chats
          </h3>
          
          <div style={{ marginTop: "15px" }}>
            {chatHistory.map(chat => (
              <div 
                key={chat.id}
                onClick={() => selectChat(chat.id)}
                style={{
                  padding: "12px 15px",
                  borderRadius: "8px",
                  marginBottom: "8px",
                  cursor: "pointer",
                  backgroundColor: activeChat === chat.id ? "rgba(126, 111, 255, 0.15)" : "transparent",
                  border: activeChat === chat.id ? "1px solid rgba(126, 111, 255, 0.3)" : "1px solid transparent",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <i className="fas fa-message" style={{ color: "#7e6fff", fontSize: "0.9rem" }}></i>
                  <span style={{ 
                    fontSize: "0.95rem",
                    color: activeChat === chat.id ? "#e2e8f0" : "#94a3b8"
                  }}>
                    {chat.title}
                  </span>
                </div>
                <span style={{ fontSize: "0.75rem", color: "#64748b" }}>{chat.date}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div style={{ 
          position: "absolute", 
          bottom: "20px", 
          left: "20px", 
          right: "20px",
          padding: "15px",
          borderRadius: "8px",
          backgroundColor: "rgba(30, 41, 59, 0.5)",
          border: "1px solid #2d3749",
          fontSize: "0.8rem",
          color: "#94a3b8"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
            <i className="fas fa-circle-info" style={{ color: "#7e6fff" }}></i>
            <strong>DSA Instructor AI v1.0</strong>
          </div>
          <p style={{ margin: 0 }}>Specialized in Data Structures and Algorithms</p>
        </div>
      </div>
      
      {/* Main Content */}
      <div style={{ 
        flex: 1,
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        overflow: "hidden"
      }}>
        {/* Header */}
        <div style={{
          padding: "16px 20px",
          borderBottom: "1px solid #2d3749",
          display: "flex",
          alignItems: "center",
          backgroundColor: "#1e293b"
        }}>
          {!sidebarOpen && (
            <button 
              onClick={() => setSidebarOpen(true)}
              style={{ 
                background: "none", 
                border: "none", 
                color: "#94a3b8", 
                cursor: "pointer",
                fontSize: "1.2rem",
                marginRight: "15px"
              }}
            >
              <i className="fas fa-bars"></i>
            </button>
          )}
          
          <h1 style={{ 
  margin: 0, 
  fontSize: "1.4rem", 
  fontWeight: 600,
  flex: 1,
  
  // Just a simple, visible text color
  color: "#e2e8f0" 
}}>
  {activeChat ? chatHistory.find(c => c.id === activeChat)?.title : "New Chat"}
</h1>
          
          <button 
            onClick={startNewChat}
            style={{ 
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 16px",
              borderRadius: "8px",
              border: "1px solid #2d3749",
              background: "rgba(30, 41, 59, 0.5)",
              color: "#e2e8f0",
              cursor: "pointer",
              fontSize: "0.9rem"
            }}
          >
            <i className="fas fa-plus"></i>
            New Chat
          </button>
        </div>
        
        {/* Chat Messages */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px",
          backgroundColor: "#121826",
          display: "flex",
          flexDirection: "column"
        }}>
          {messages.length === 0 && !activeChat && (
            <div style={{
              textAlign: "center",
              color: "#94a3b8",
              margin: "auto",
              padding: "20px",
              maxWidth: "600px"
            }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>💬</div>
              <h3 style={{ margin: "0 0 8px", fontWeight: 600, color: "#e2e8f0" }}>Start a conversation</h3>
              <p>Ask your DSA questions and get expert guidance</p>
              <div style={{ 
                background: "rgba(30, 41, 59, 0.7)", 
                padding: "15px", 
                borderRadius: "12px", 
                marginTop: "20px",
                borderLeft: "4px solid #7e6fff",
                textAlign: "left"
              }}>
                <p style={{ margin: "0 0 10px" }}><strong>Try asking:</strong></p>
                <ul style={{ margin: 0, paddingLeft: "20px" }}>
                  <li>Explain time complexity of Dijkstra's algorithm</li>
                  <li>How to implement a binary search tree in Python?</li>
                  <li>What's the difference between BFS and DFS?</li>
                </ul>
              </div>
            </div>
          )}
          
          {messages.length === 0 && activeChat && (
            <div style={{
              textAlign: "center",
              color: "#94a3b8",
              margin: "auto",
              padding: "20px",
              maxWidth: "600px"
            }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>💬</div>
              <h3 style={{ margin: "0 0 8px", fontWeight: 600, color: "#e2e8f0" }}>
                {chatHistory.find(c => c.id === activeChat)?.title}
              </h3>
              <p>Select a different chat or start a new conversation</p>
            </div>
          )}
          
          {messages.map((m, i) => (
            <div key={i} style={{ 
              display: "flex", 
              justifyContent: m.role === "user" ? "flex-end" : "flex-start",
              marginBottom: "16px"
            }}>
              <div style={{
                maxWidth: "70%",
                padding: "12px 16px",
                borderRadius: "18px",
                backgroundColor: m.role === "user" ? "#7e6fff" : "#2d3749",
                color: m.role === "user" ? "white" : "#e2e8f0",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)"
              }}>
                <div style={{ 
                  fontSize: "14px", 
                  fontWeight: 600, 
                  marginBottom: "6px",
                  opacity: 0.9,
                  display: "flex",
                  alignItems: "center",
                  gap: "8px"
                }}>
              {m.role === "user" ? (
                <>
                  <i className="fas fa-user" style={{fontSize: "12px"}}></i>
                  You
                </>
              ) : (
                <>
                  <i className="fas fa-robot" style={{fontSize: "12px"}}></i>
                  Instructor
                </>
              )}
                </div>
                <div style={{lineHeight: "1.5"}}>{m.text}</div>
              </div>
            </div>
          ))}
          
          {loading && (
            <div style={{ 
              display: "flex", 
              justifyContent: "flex-start",
              marginBottom: "16px"
            }}>
              <div style={{
                padding: "12px 16px",
                borderRadius: "18px",
                backgroundColor: "#2d3749",
                color: "#e2e8f0",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}>
                <div style={{ 
                  width: "8px", 
                  height: "8px", 
                  borderRadius: "50%", 
                  backgroundColor: "#7e6fff",
                  animation: "pulse 1.5s infinite"
                }}></div>
                <div style={{ 
                  width: "8px", 
                  height: "8px", 
                  borderRadius: "50%", 
                  backgroundColor: "#7e6fff",
                  animation: "pulse 1.5s infinite",
                  animationDelay: "0.3s"
                }}></div>
                <div style={{ 
                  width: "8px", 
                  height: "8px", 
                  borderRadius: "50%", 
                  backgroundColor: "#7e6fff",
                  animation: "pulse 1.5s infinite",
                  animationDelay: "0.6s"
                }}></div>
                <span style={{marginLeft: "8px"}}>Thinking...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={sendMessage} style={{ 
          padding: "20px", 
          borderTop: "1px solid #2d3749",
          display: "flex", 
          gap: "12px",
          backgroundColor: "#1e293b"
        }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your DSA question..."
            style={{ 
              flex: 1, 
              padding: "14px 18px", 
              borderRadius: "12px", 
              border: "1px solid #2d3749",
              fontSize: "16px",
              outline: "none",
              transition: "all 0.3s ease",
              backgroundColor: "rgba(30, 41, 59, 0.7)",
              color: "#e2e8f0",
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#7e6fff";
              e.target.style.boxShadow = "0 0 0 3px rgba(126, 111, 255, 0.2)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#2d3749";
              e.target.style.boxShadow = "0 2px 6px rgba(0, 0, 0, 0.1)";
            }}
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()} 
            style={{ 
              padding: "14px 24px", 
              borderRadius: "12px", 
              background: "linear-gradient(135deg, #7e6fff, #6a5af9)",
              color: "white",
              border: "none",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.3s ease",
              opacity: (loading || !input.trim()) ? 0.6 : 1,
              boxShadow: "0 4px 15px rgba(126, 111, 255, 0.3)",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
            onMouseOver={(e) => {
              if (!loading && input.trim()) {
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = "0 6px 20px rgba(126, 111, 255, 0.4)";
              }
            }}
            onMouseOut={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 4px 15px rgba(126, 111, 255, 0.3)";
            }}
          >
            <i className="fas fa-paper-plane"></i>
            Send
          </button>
        </form>
      </div>

      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.4; }
          100% { opacity: 1; }
        }
        
        body {
          margin: 0;
          background-color: #121826;
          color: #e2e8f0;
        }
        
        #root {
          width: 100%;
        }
      `}</style>
      
      {/* Add Font Awesome for icons */}
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
    </div>
  );
}