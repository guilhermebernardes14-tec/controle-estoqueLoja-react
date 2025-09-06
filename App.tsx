import { useState, useEffect, FormEvent, KeyboardEvent } from 'react';
import { supabase } from './lib/supabaseClient';
import './App.css';

type InventoryItem = {
  id: number;
  name: string;
  stock: number;
  image_url?: string;
};

function App() {
  const [loading, setLoading] = useState<boolean>(true);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newStock, setNewStock] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingStock, setEditingStock] = useState<number>(0);

  useEffect(() => {
    async function fetchInventory() {
      try {
        setLoading(true);
        // Ordena os dados pelo ID ao buscar
        const { data, error: fetchError } = await supabase
          .from('inventory')
          .select('*')
          .order('id', { ascending: true });

        if (fetchError) throw fetchError;
        if (data) setItems(data);
      } catch (err: any) {
        setError(`Erro ao carregar o inventário: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }
    fetchInventory();
  }, []);

  async function handleAddItem(event: FormEvent) {
    event.preventDefault();
    if (!newName || !newStock) {
      alert('Por favor, preencha o nome e o estoque.');
      return;
    }
    try {
      const { data, error: insertError } = await supabase
        .from('inventory')
        .insert([{ name: newName, stock: parseInt(newStock) }])
        .select();
      if (insertError) throw insertError;
      if (data) setItems([...items, data[0]]);
      setNewName('');
      setNewStock('');
    } catch (err: any) {
      alert(`Erro ao adicionar o item: ${err.message}`);
    }
  }

  async function handleUpdateStock(itemId: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return;
    try {
      const { error: updateError } = await supabase.from('inventory').update({ stock: editingStock }).eq('id', itemId);
      if (updateError) throw updateError;
      setItems(items.map(item => item.id === itemId ? { ...item, stock: editingStock } : item));
    } catch (err: any) {
      alert(`Erro ao atualizar o item: ${err.message}`);
    } finally {
      setEditingId(null);
    }
  }

  function startEditing(item: InventoryItem) {
    setEditingId(item.id);
    setEditingStock(item.stock);
  }

  async function handleDeleteItem(itemId: number) {
    if (!window.confirm("Você tem certeza que deseja deletar este item?")) {
      return;
    }
    try {
      const { error: deleteError } = await supabase.from('inventory').delete().eq('id', itemId);
      if (deleteError) throw deleteError;
      setItems(items.filter(item => item.id !== itemId));
    } catch (err: any) {
      alert(`Erro ao deletar o item: ${err.message}`);
    }
  }

  if (loading) return <div>Carregando...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="App">
      <h1>Controle de Estoque</h1>
      <form onSubmit={handleAddItem} className="add-item-form">
        <h3>Adicionar Novo Produto</h3>
        <input type="text" placeholder="Nome do Produto" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <input type="number" placeholder="Quantidade em Estoque" value={newStock} onChange={(e) => setNewStock(e.target.value)} />
        <button type="submit">Adicionar</button>
      </form>
      <div className="table-container"> 
      <table>
        <thead>
          <tr>
            <th className="image-col">Imagem</th>
            <th className="id-col">ID</th>
            <th className="name-col">Nome do Produto</th>
            <th className="stock-col-header">Quantidade em Estoque</th>
            <th className="actions-col">Ações</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                {item.image_url && <img src={item.image_url} alt={item.name} className="product-avatar" />}
              </td>
              <td className="id-col">{item.id}</td>
              <td>{item.name}</td>
              <td onClick={() => startEditing(item)} className="stock-cell">
                {editingId === item.id ? (
                  <input type="number" value={editingStock} onChange={(e) => setEditingStock(parseInt(e.target.value))} onKeyDown={(e) => handleUpdateStock(item.id, e)} onBlur={() => setEditingId(null)} autoFocus />
                ) : (
                  <span>{item.stock}</span>
                )}
              </td>
              <td className="actions-col" >
                <button onClick={() => handleDeleteItem(item.id)} className="delete-button " >Deletar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div> 
    </div>
  );
}

export default App;