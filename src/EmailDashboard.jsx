import React, { useState, useEffect, useRef } from "react";
import { 
  Search, 
  Mail, 
  Filter, 
  Bell, 
  Star, 
  Users, 
  Shield, 
  Heart,
  Send,
  Paperclip,
  X,
  Plus,
  Minus
} from "lucide-react";

// Mock data with participants
const mockEmails = [
  {
    id: "1",
    sender: "Alex Johnson",
    senderEmail: "alex.johnson@example.com",
    subject: "Partnership Opportunity",
    preview: "I'm interested in discussing a potential partnership with your company...",
    date: "2023-06-15T14:30:00",
    read: false,
    category: "Interested",
    account: "Gmail",
    folder: "Inbox",
    hasAttachment: true,
    participants: ["alex.johnson@example.com", "sarah.w@example.com", "david.chen@startup.io"]
  },
  {
    id: "2",
    sender: "Sarah Williams",
    senderEmail: "sarah.w@example.com",
    subject: "Product Inquiry",
    preview: "Could you provide more details about your latest product release?",
    date: "2023-06-15T11:45:00",
    read: true,
    category: "More Information",
    account: "Outlook",
    folder: "Inbox",
    hasAttachment: false,
    participants: ["sarah.w@example.com", "product@company.com"]
  },
  {
    id: "3",
    sender: "Marketing Team",
    senderEmail: "marketing@company.com",
    subject: "Weekly Newsletter",
    preview: "Check out our latest updates and industry insights...",
    date: "2023-06-14T09:15:00",
    read: true,
    category: "Not Interested",
    account: "Gmail",
    folder: "Inbox",
    hasAttachment: false,
    participants: ["marketing@company.com", "newsletter@company.com", "info@company.com", "support@company.com", "sales@company.com"]
  },
  {
    id: "4",
    sender: "David Chen",
    senderEmail: "david.chen@startup.io",
    subject: "Investment Proposal",
    preview: "We're seeking funding for our new AI-powered solution...",
    date: "2023-06-14T16:20:00",
    read: false,
    category: "Unsure",
    account: "Yahoo",
    folder: "Inbox",
    hasAttachment: true,
    participants: ["david.chen@startup.io", "investor@vc.com", "finance@startup.io"]
  }
];

const accounts = ["Gmail", "Outlook", "Yahoo", "Custom"];
const folders = ["Inbox", "Sent", "Drafts", "Archive"];
const categories = ["Interested", "Not Interested", "More Information", "Unsure"];

// Simple UI components
const Button = ({ children, variant = "default", size = "md", className = "", ...props }) => {
  const baseClasses = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const variantClasses = variant === "default" 
    ? "bg-blue-600 text-white hover:bg-blue-700" 
    : variant === "outline" 
      ? "border border-gray-300 bg-white hover:bg-gray-100" 
      : "hover:bg-gray-100";
  const sizeClasses = size === "sm" 
    ? "h-8 px-3 text-sm" 
    : size === "lg" 
      ? "h-11 px-8 py-2" 
      : "h-10 py-2 px-4";
  
  return (
    <button 
      className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const Input = ({ className = "", ...props }) => (
  <input 
    className={`flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...props}
  />
);

const Textarea = ({ className = "", ...props }) => (
  <textarea
    className={`flex min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...props}
  />
);

const Card = ({ children, className = "" }) => (
  <div className={`rounded-lg border bg-white text-gray-900 shadow-sm ${className}`}>
    {children}
  </div>
);

const CardContent = ({ children, className = "" }) => (
  <div className={`p-6 pt-0 ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, className = "", variant = "default" }) => {
  const baseClasses = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";
  const variantClasses = variant === "default" 
    ? "border-transparent bg-blue-100 text-blue-800" 
    : "border-transparent bg-gray-100 text-gray-800";
  
  return (
    <div className={`${baseClasses} ${variantClasses} ${className}`}>
      {children}
    </div>
  );
};

const Avatar = ({ children, className = "" }) => (
  <div className={`relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full ${className}`}>
    {children}
  </div>
);

const AvatarFallback = ({ children, className = "" }) => (
  <div className={`flex h-full w-full items-center justify-center rounded-full bg-gray-100 ${className}`}>
    {children}
  </div>
);

export default function EmailDashboard() {
  // State
  const [emails, setEmails] = useState(mockEmails);
  const [filteredEmails, setFilteredEmails] = useState(mockEmails);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAccount, setSelectedAccount] = useState("All");
  const [selectedFolder, setSelectedFolder] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [suggestedReplies, setSuggestedReplies] = useState([]);
  const [showCompose, setShowCompose] = useState(false);
  const [composeData, setComposeData] = useState({
    to: "",
    subject: "",
    body: ""
  });
  const [attachments, setAttachments] = useState([]);
  const [maxParticipants, setMaxParticipants] = useState(3);
  const fileInputRef = useRef(null);

  // Filter emails based on selections
  useEffect(() => {
    let result = emails;
    
    if (selectedAccount !== "All") {
      result = result.filter(email => email.account === selectedAccount);
    }
    
    if (selectedFolder !== "All") {
      result = result.filter(email => email.folder === selectedFolder);
    }
    
    if (selectedCategory !== "All") {
      result = result.filter(email => email.category === selectedCategory);
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(email => 
        email.subject.toLowerCase().includes(query) || 
        email.preview.toLowerCase().includes(query) ||
        email.sender.toLowerCase().includes(query)
      );
    }
    
    setFilteredEmails(result);
  }, [emails, selectedAccount, selectedFolder, selectedCategory, searchQuery]);

  // Simulate AI categorization
  const categorizeEmail = (emailId) => {
    const newCategory = categories[Math.floor(Math.random() * categories.length)];
    setEmails(prev => prev.map(email => 
      email.id === emailId ? { ...email, category: newCategory } : email
    ));
  };

  // Simulate AI reply suggestions
  const generateReplySuggestions = (email) => {
    const suggestions = [
      `Hi ${email.sender.split(' ')[0]},\n\nThank you for your interest. I'd be happy to discuss this further.`,
      `Hello ${email.sender.split(' ')[0]},\n\nCould you provide more details about your requirements?`,
      `Dear ${email.sender.split(' ')[0]},\n\nI've reviewed your message and would like to schedule a call.`
    ];
    setSuggestedReplies(suggestions);
  };

  // Handle email selection
  const handleEmailSelect = (email) => {
    setSelectedEmail(email);
    generateReplySuggestions(email);
    
    // Mark as read
    if (!email.read) {
      setEmails(prev => prev.map(e => 
        e.id === email.id ? { ...e, read: true } : e
      ));
    }
  };

  // Handle compose form changes
  const handleComposeChange = (field, value) => {
    setComposeData(prev => ({ ...prev, [field]: value }));
  };

  // Handle file attachment
  const handleFileAttach = (e) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setAttachments(prev => [...prev, ...files]);
    }
  };

  // Remove attachment
  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Send email
  const handleSendEmail = () => {
    // In a real app, this would make an API call to send the email
    console.log("Sending email:", composeData);
    console.log("Attachments:", attachments);
    
    // Reset form
    setComposeData({ to: "", subject: "", body: "" });
    setAttachments([]);
    setShowCompose(false);
    
    // Show success message
    alert("Email sent successfully!");
  };

  // Get category color
  const getCategoryColor = (category) => {
    switch (category) {
      case "Interested": return "bg-green-100 text-green-800";
      case "Not Interested": return "bg-red-100 text-red-800";
      case "More Information": return "bg-blue-100 text-blue-800";
      case "Unsure": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Render participants with max limit
  const renderParticipants = (participants) => {
    const visibleParticipants = participants.slice(0, maxParticipants);
    const remainingCount = participants.length - maxParticipants;
    
    return (
      <div className="flex items-center">
        <div className="flex -space-x-2">
          {visibleParticipants.map((email, index) => {
            const name = email.split('@')[0].split('.')[0];
            return (
              <Avatar key={index} className="border-2 border-white w-6 h-6">
                <AvatarFallback className="text-[8px]">
                  {name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            );
          })}
        </div>
        {remainingCount > 0 && (
          <span className="ml-2 text-xs text-gray-500">
            +{remainingCount} more
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-800">Email Manager</h1>
        </div>
        
        <div className="p-4">
          <Button 
            className="w-full mb-6" 
            onClick={() => setShowCompose(true)}
          >
            <Send className="mr-2 h-4 w-4" />
            Compose
          </Button>
          
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">Accounts</h2>
            <div className="space-y-1">
              <Button 
                variant={selectedAccount === "All" ? "default" : "outline"} 
                className="w-full justify-start"
                onClick={() => setSelectedAccount("All")}
              >
                <Mail className="mr-2 h-4 w-4" />
                All Accounts
              </Button>
              {accounts.map(account => (
                <Button 
                  key={account}
                  variant={selectedAccount === account ? "default" : "outline"} 
                  className="w-full justify-start"
                  onClick={() => setSelectedAccount(account)}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  {account}
                </Button>
              ))}
            </div>
          </div>
          
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">Folders</h2>
            <div className="space-y-1">
              <Button 
                variant={selectedFolder === "All" ? "default" : "outline"} 
                className="w-full justify-start"
                onClick={() => setSelectedFolder("All")}
              >
                <Filter className="mr-2 h-4 w-4" />
                All Folders
              </Button>
              {folders.map(folder => (
                <Button 
                  key={folder}
                  variant={selectedFolder === folder ? "default" : "outline"} 
                  className="w-full justify-start"
                  onClick={() => setSelectedFolder(folder)}
                >
                  <Filter className="mr-2 h-4 w-4" />
                  {folder}
                </Button>
              ))}
            </div>
          </div>
          
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">Categories</h2>
            <div className="space-y-1">
              <Button 
                variant={selectedCategory === "All" ? "default" : "outline"} 
                className="w-full justify-start"
                onClick={() => setSelectedCategory("All")}
              >
                <Star className="mr-2 h-4 w-4" />
                All Categories
              </Button>
              {categories.map(category => (
                <Button 
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"} 
                  className="w-full justify-start"
                  onClick={() => setSelectedCategory(category)}
                >
                  <div className={`w-3 h-3 rounded-full mr-2 ${
                    category === "Interested" ? "bg-green-500" :
                    category === "Not Interested" ? "bg-red-500" :
                    category === "More Information" ? "bg-blue-500" : "bg-yellow-500"
                  }`} />
                  {category}
                </Button>
              ))}
            </div>
          </div>
          
          {/* Max Participants Control */}
          <div className="mt-8">
            <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">Participants Display</h2>
            <div className="flex items-center justify-between">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setMaxParticipants(prev => Math.max(1, prev - 1))}
                disabled={maxParticipants <= 1}
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="text-sm font-medium">{maxParticipants} per row</span>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setMaxParticipants(prev => prev + 1)}
                disabled={maxParticipants >= 10}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Controls how many participants are shown in email rows
            </p>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="relative w-96">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search emails..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </Button>
              <Avatar>
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
        
        <div className="flex flex-1 overflow-hidden">
          {/* Email List */}
          <div className={`w-1/2 border-r border-gray-200 flex flex-col ${selectedEmail ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">
                {selectedAccount === "All" ? "All Accounts" : selectedAccount} - 
                {selectedFolder === "All" ? " All Folders" : ` ${selectedFolder}`}
              </h2>
              <p className="text-sm text-gray-500">{filteredEmails.length} emails</p>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {filteredEmails.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">No emails found</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {filteredEmails.map(email => (
                    <div 
                      key={email.id}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedEmail?.id === email.id ? "bg-blue-50" : ""
                      } ${!email.read ? "bg-blue-50/50" : ""}`}
                      onClick={() => handleEmailSelect(email)}
                    >
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mr-3">
                          <Avatar>
                            <AvatarFallback>
                              {email.sender.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className={`text-sm font-medium truncate ${
                              !email.read ? "text-gray-900 font-bold" : "text-gray-700"
                            }`}>
                              {email.sender}
                            </h3>
                            <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                              {new Date(email.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className={`text-sm truncate ${
                            !email.read ? "text-gray-900 font-medium" : "text-gray-600"
                          }`}>
                            {email.subject}
                          </p>
                          <p className="text-xs text-gray-500 truncate mt-1">
                            {email.preview}
                          </p>
                          <div className="flex items-center mt-2">
                            <Badge className={`${getCategoryColor(email.category)} text-xs`}>
                              {email.category}
                            </Badge>
                            {email.hasAttachment && (
                              <span className="ml-2 text-xs text-gray-500">📎 Attachment</span>
                            )}
                          </div>
                          
                          {/* Participants Section */}
                          <div className="mt-2">
                            <div className="flex items-center text-xs text-gray-500">
                              <Users className="h-3 w-3 mr-1" />
                              {renderParticipants(email.participants)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* Email Detail */}
          <div className={`flex-1 flex flex-col ${selectedEmail ? 'flex' : 'hidden md:flex'}`}>
            {selectedEmail ? (
              <>
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setSelectedEmail(null)}
                      className="md:hidden"
                    >
                      Back to emails
                    </Button>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Heart className="h-4 w-4 mr-1" />
                        Favorite
                      </Button>
                      <Button variant="outline" size="sm">
                        <Shield className="h-4 w-4 mr-1" />
                        Archive
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="mb-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h1 className="text-2xl font-bold text-gray-900">{selectedEmail.subject}</h1>
                        <div className="flex items-center mt-2">
                          <Avatar className="h-8 w-8 mr-2">
                            <AvatarFallback>
                              {selectedEmail.sender.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{selectedEmail.sender}</p>
                            <p className="text-xs text-gray-500">{selectedEmail.senderEmail}</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">
                          {new Date(selectedEmail.date).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(selectedEmail.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-4 flex items-center">
                      <Badge className={`${getCategoryColor(selectedEmail.category)} text-sm`}>
                        {selectedEmail.category}
                      </Badge>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="ml-2"
                        onClick={() => categorizeEmail(selectedEmail.id)}
                      >
                        <RefreshIcon />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Participants Detail */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-700 mb-2 flex items-center">
                      <Users className="h-4 w-4 mr-2" />
                      Participants ({selectedEmail.participants.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedEmail.participants.map((email, index) => (
                        <Badge key={index} variant="default" className="text-xs">
                          {email}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="prose max-w-none">
                    <p>Hello,</p>
                    <p>{selectedEmail.preview}</p>
                    <p>I would love to discuss this further. Please let me know your availability for a call next week.</p>
                    <p>Best regards,<br/>{selectedEmail.sender}</p>
                  </div>
                  
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Suggested Replies</h3>
                    <div className="space-y-3">
                      {suggestedReplies.map((reply, index) => (
                        <Card 
                          key={index} 
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => setComposeData(prev => ({
                            ...prev,
                            body: reply
                          }))}
                        >
                          <CardContent className="p-4">
                            <p className="text-sm whitespace-pre-line">{reply}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="p-4 border-t border-gray-200">
                  <div className="flex space-x-2">
                    <Input 
                      placeholder="Type your reply..." 
                      className="flex-1" 
                      value={composeData.body}
                      onChange={(e) => setComposeData(prev => ({ ...prev, body: e.target.value }))}
                    />
                    <Button onClick={() => setShowCompose(true)}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Mail className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No email selected</h3>
                  <p className="mt-1 text-sm text-gray-500">Select an email to read</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Compose Email Modal */}
      {showCompose && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold">Compose Email</h3>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setShowCompose(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
                  <Input
                    value={composeData.to}
                    onChange={(e) => handleComposeChange('to', e.target.value)}
                    placeholder="recipient@example.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <Input
                    value={composeData.subject}
                    onChange={(e) => handleComposeChange('subject', e.target.value)}
                    placeholder="Email subject"
                  />
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-sm font-medium text-gray-700">Message</label>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      multiple
                      onChange={handleFileAttach}
                    />
                  </div>
                  <Textarea
                    value={composeData.body}
                    onChange={(e) => handleComposeChange('body', e.target.value)}
                    placeholder="Write your message here..."
                    className="min-h-[200px]"
                  />
                </div>
                
                {attachments.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Attachments</label>
                    <div className="space-y-2">
                      {attachments.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                          <div className="flex items-center">
                            <Paperclip className="h-4 w-4 text-gray-500 mr-2" />
                            <span className="text-sm truncate max-w-xs">{file.name}</span>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => removeAttachment(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="p-4 border-t flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setShowCompose(false)}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSendEmail}
                disabled={!composeData.to || !composeData.subject}
              >
                <Send className="h-4 w-4 mr-2" />
                Send
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Refresh icon component
function RefreshIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}