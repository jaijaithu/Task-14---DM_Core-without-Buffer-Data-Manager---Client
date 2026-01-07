import React from 'react';

const Larger_Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <>
    <div className="fixed inset-0  bg-opacity-50 flex justify-center items-center z-50 overflow-auto backdrop-blur-sm">
      <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 rounded-lg p-2 shadow-lg max-h-[90vh] w-full md:max-w-4xl overflow-y-auto custom-scrollbar">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="text-gray-100 float-right text-3xl"
        >
          &times;
        </button>

        {/* Modal Content */}
        <div className="overflow-y-auto max-h-full custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
    <style jsx>{`
    /* Custom scrollbar styles */
    .custom-scrollbar::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
  
    .custom-scrollbar::-webkit-scrollbar-track {
      background: #2d3748; /* gray-800 */
    }
  
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background-color: #2d3748; /* gray-700 */
      border-radius: 4px;
    }
  
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background-color: #2d3748; /* gray-600 */
    }
  `}</style>
  </>
  );
};

export default Larger_Modal;
