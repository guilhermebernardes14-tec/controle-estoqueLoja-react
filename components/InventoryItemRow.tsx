
import React, { useState } from 'react';
import { InventoryItem } from '../types';

interface InventoryItemRowProps {
  item: InventoryItem;
  onStockUpdate: (itemId: number, change: number) => void;
}

const InventoryItemRow: React.FC<InventoryItemRowProps> = ({ item, onStockUpdate }) => {
  const [amount, setAmount] = useState<number>(1);
  const [error, setError] = useState<string>('');

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (isNaN(value) || value <= 0) {
      setAmount(1);
    } else {
      setAmount(value);
    }
    setError('');
  };

  const handleInbound = () => {
    onStockUpdate(item.id, amount);
    setError('');
  };

  const handleOutbound = () => {
    if (item.stock < amount) {
      setError('Saída maior que o estoque.');
    } else {
      onStockUpdate(item.id, -amount);
      setError('');
    }
  };

  const stockColor = item.stock === 0 ? 'text-danger' : item.stock < 10 ? 'text-yellow-400' : 'text-on-surface';

  return (
    <tr className="hover:bg-gray-800/50 transition-colors">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-on-surface">{item.name}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-center">
        <span className={`text-lg font-bold ${stockColor}`}>{item.stock}</span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center justify-center gap-2">
          <input
            type="number"
            min="1"
            value={amount}
            onChange={handleAmountChange}
            className="w-20 text-center bg-background border border-gray-600 rounded-md py-2 px-2 focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            onClick={handleInbound}
            className="bg-secondary/20 text-secondary hover:bg-secondary/30 font-bold py-2 px-3 rounded-md transition-colors"
            aria-label={`Adicionar ${amount} ao estoque de ${item.name}`}
          >
            Entrada (+)
          </button>
          <button
            onClick={handleOutbound}
            className="bg-danger/20 text-danger hover:bg-danger/30 font-bold py-2 px-3 rounded-md transition-colors"
            aria-label={`Remover ${amount} do estoque de ${item.name}`}
          >
            Saída (-)
          </button>
        </div>
        {error && <p className="text-xs text-danger text-center mt-1">{error}</p>}
      </td>
    </tr>
  );
};

export default InventoryItemRow;
