import React, { useState, useCallback, useEffect, useRef } from 'react';
import { InventoryItem } from '../types';
import { INITIAL_INVENTORY_ITEMS } from '../constants';
import InventoryItemRow from './InventoryItemRow';
import { LogoutIcon, UploadIcon, DownloadIcon } from './ui/Icons';

interface InventoryScreenProps {
  onLogout: () => void;
}

const InventoryScreen: React.FC<InventoryScreenProps> = ({ onLogout }) => {
  const [items, setItems] = useState<InventoryItem[]>(() => {
    try {
      const savedItems = localStorage.getItem('inventoryItems');
      return savedItems ? JSON.parse(savedItems) : INITIAL_INVENTORY_ITEMS;
    } catch (error) {
      console.error("Failed to parse inventory items from localStorage", error);
      return INITIAL_INVENTORY_ITEMS;
    }
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('inventoryItems', JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save inventory items to localStorage", error);
    }
  }, [items]);

  const handleStockUpdate = useCallback((itemId: number, change: number) => {
    setItems(currentItems =>
      currentItems.map(item => {
        if (item.id === itemId) {
          const newStock = item.stock + change;
          return { ...item, stock: newStock < 0 ? 0 : newStock };
        }
        return item;
      })
    );
  }, []);
  
  const handleExport = () => {
    const header = 'id,name,stock\n';
    const csvContent = items
      .map(item => `${item.id},"${item.name.replace(/"/g, '""')}",${item.stock}`)
      .join('\n');
    
    const blob = new Blob([header + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
      URL.revokeObjectURL(link.href);
    }
    link.href = URL.createObjectURL(blob);
    link.download = 'estoque.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
        const header = lines.shift()?.toLowerCase().split(',') || [];
        
        if (header[0] !== 'id' || header[1] !== 'name' || header[2] !== 'stock') {
          throw new Error('Cabeçalho do CSV inválido. Esperado: id,name,stock');
        }

        const newItems: InventoryItem[] = lines.map((line, index) => {
          const parts = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g) || [];
          if (parts.length !== 3) throw new Error(`Linha ${index + 2}: Formato inválido.`);
          
          const id = parseInt(parts[0], 10);
          const name = parts[1].replace(/"/g, '');
          const stock = parseInt(parts[2], 10);

          if (isNaN(id) || isNaN(stock)) {
            throw new Error(`Linha ${index + 2}: 'id' e 'stock' devem ser números.`);
          }
          return { id, name, stock };
        });
        setItems(newItems);
        alert('Dados importados com sucesso!');
      } catch (error: any) {
        alert(`Erro ao importar o arquivo: ${error.message}`);
      } finally {
        // Reset file input to allow re-uploading the same file
        if (event.target) {
            event.target.value = '';
        }
      }
    };
    reader.readAsText(file);
  };


  const totalStock = items.reduce((sum, item) => sum + item.stock, 0);
  const totalItems = items.length;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-bold text-on-surface">Controle de Estoque</h1>
            <p className="text-on-surface-secondary mt-1">Gerencie os produtos da sua loja.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleImportClick}
            className="flex items-center gap-2 bg-surface hover:bg-gray-700 text-on-surface font-semibold py-2 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary"
          >
            <UploadIcon />
            Importar
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-surface hover:bg-gray-700 text-on-surface font-semibold py-2 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary"
          >
            <DownloadIcon />
            Exportar
          </button>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 bg-surface hover:bg-gray-700 text-on-surface font-semibold py-2 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary"
          >
            <LogoutIcon />
            Sair
          </button>
        </div>
      </header>
      
      <input type="file" accept=".csv" ref={fileInputRef} onChange={handleFileChange} className="hidden" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-surface p-6 rounded-xl shadow-lg">
            <h2 className="text-on-surface-secondary font-bold">Total de Itens</h2>
            <p className="text-3xl font-extrabold text-on-surface">{totalItems}</p>
        </div>
        <div className="bg-surface p-6 rounded-xl shadow-lg">
            <h2 className="text-on-surface-secondary font-bold">Estoque Total</h2>
            <p className="text-3xl font-extrabold text-on-surface">{totalStock}</p>
        </div>
      </div>


      <div className="bg-surface rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-on-surface-secondary uppercase tracking-wider">Produto</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-on-surface-secondary uppercase tracking-wider">Estoque Atual</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-on-surface-secondary uppercase tracking-wider">Ações de Estoque</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {items.map(item => (
                <InventoryItemRow key={item.id} item={item} onStockUpdate={handleStockUpdate} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InventoryScreen;
