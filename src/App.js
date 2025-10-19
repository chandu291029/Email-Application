import React from 'react';
import EmailDashboard from './EmailDashboard';
import './App.css';

function App() {
  return (
    <div className="App">
      {/* Floating background elements arranged for visual balance */}
      <div className="float-element-1"></div>
      <div className="float-element-2"></div>
      <div className="float-element-3"></div>
      <div className="float-element-4"></div>
      
      {/* Content container with enhanced glass effect */}
      <div className="content-container">
        <EmailDashboard />
      </div>
    </div>
  );
}

export default App;