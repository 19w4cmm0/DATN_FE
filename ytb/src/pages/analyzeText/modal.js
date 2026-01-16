import React, { useState, useEffect } from 'react';

const SaveModal = ({ isOpen, onClose, onSave, initialName }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (isOpen) {
      setName(initialName || '');
      setError('');
    }
  }, [isOpen, initialName]);

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('Vui lòng nhập tên tài liệu');
      return;
    }
    onSave(name.trim());
    setName('');
    setError('');
  };

  const handleClose = () => {
    setName('');
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Lưu tài liệu</h2>
        
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            Tên tài liệu
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="Nhập tên tài liệu..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
            autoFocus
          />
          {error && (
            <p className="text-red-500 text-sm mt-1">{error}</p>
          )}
        </div>

        <div className="flex gap-2 justify-end">
          <button
            onClick={handleClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
};

export default SaveModal;
