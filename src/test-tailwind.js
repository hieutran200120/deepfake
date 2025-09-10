// Test file to verify Tailwind CSS is working
import React from 'react';

const TestTailwind = () => {
  return (
    <div className="bg-blue-500 text-white p-4 m-4 rounded-lg shadow-lg">
      <h1 className="text-2xl font-bold">Tailwind CSS Test</h1>
      <p className="text-lg">If you see this styled, Tailwind is working!</p>
      <button className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded mt-2">
        Test Button
      </button>
    </div>
  );
};

export default TestTailwind;
