import { useState, useEffect } from 'react';
import type { Duck, CreateDuckDto, UpdateDuckDto } from './types/duck';
import { duckApi } from './services/api';
import { DuckTable } from './components/DuckTable';
import { DuckForm } from './components/DuckForm';
import { DeleteConfirmation } from './components/DeleteConfirmation';

type FormMode = 'none' | 'add' | 'edit';

function App() {
  const [ducks, setDucks] = useState<Duck[]>([]);
  const [formMode, setFormMode] = useState<FormMode>('none');
  const [editingDuck, setEditingDuck] = useState<Duck | undefined>();
  const [deletingDuckId, setDeletingDuckId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDucks();
  }, []);

  const loadDucks = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await duckApi.getAll();
      setDucks(data);
    } catch (err) {
      setError('Failed to load ducks. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddClick = () => {
    setFormMode('add');
    setEditingDuck(undefined);
  };

  const handleEditClick = (duck: Duck) => {
    setFormMode('edit');
    setEditingDuck(duck);
  };

  const handleDeleteClick = (id: string) => {
    setDeletingDuckId(id);
  };

  const handleFormSubmit = async (data: CreateDuckDto | UpdateDuckDto) => {
    setLoading(true);
    setError(null);
    try {
      if (formMode === 'add') {
        await duckApi.create(data as CreateDuckDto);
      } else if (formMode === 'edit' && editingDuck) {
        await duckApi.update(editingDuck.id, data as UpdateDuckDto);
      }
      setFormMode('none');
      setEditingDuck(undefined);
      await loadDucks();
    } catch (err) {
      setError('Failed to save duck. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFormCancel = () => {
    setFormMode('none');
    setEditingDuck(undefined);
  };

  const handleDeleteConfirm = async () => {
    if (deletingDuckId) {
      setLoading(true);
      setError(null);
      try {
        await duckApi.delete(deletingDuckId);
        setDeletingDuckId(null);
        await loadDucks();
      } catch (err) {
        setError('Failed to delete duck. Please try again.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDeleteCancel = () => {
    setDeletingDuckId(null);
  };

  return (
    <div className="app">
      <header>
        <h1>Duck Warehouse</h1>
      </header>

      {error && <div className="error">{error}</div>}

      {formMode === 'none' && (
        <>
          <div className="add-section">
            <button onClick={handleAddClick} className="add-btn">
              Add duck
            </button>
          </div>

          {loading ? (
            <div className="loading">Loading...</div>
          ) : (
            <DuckTable
              ducks={ducks}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
          )}
        </>
      )}

      {(formMode === 'add' || formMode === 'edit') && (
        <div className="form-section">
          <h2>{formMode === 'add' ? 'Add New Duck' : 'Edit Duck'}</h2>
          <DuckForm
            duck={editingDuck}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        </div>
      )}

      {deletingDuckId && (
        <DeleteConfirmation
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </div>
  );
}

export default App;
