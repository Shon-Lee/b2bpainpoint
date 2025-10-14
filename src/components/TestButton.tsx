import React, { useState } from 'react';

export default function TestButton() {
  const [clicked, setClicked] = useState(false);
  
  const handleClick = () => {
    console.log('Button clicked');
    setClicked(true);
    
    // Make a test API request
    fetch('/api/hello')
      .then(res => res.json())
      .then(data => {
        console.log('API response:', data);
        alert('API call successful: ' + JSON.stringify(data));
      })
      .catch(err => {
        console.error('API error:', err);
        alert('API call failed: ' + err.message);
      });
  };
  
  return (
    <div className="p-4 border rounded-lg bg-white">
      <h3 className="mb-4 text-lg font-semibold">Test Button Component</h3>
      <button
        onClick={handleClick}
        className="px-4 py-2 bg-blue-500 text-white rounded"
      >
        {clicked ? 'Button Clicked' : 'Click Test Button'}
      </button>
      {clicked && (
        <p className="mt-2 text-green-600">
          Button was clicked! Check console for logs.
        </p>
      )}
    </div>
  );
}