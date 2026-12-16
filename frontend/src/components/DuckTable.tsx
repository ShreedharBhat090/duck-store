import type { Duck } from '../types/duck';

interface DuckTableProps {
  ducks: Duck[];
  onEdit: (duck: Duck) => void;
  onDelete: (id: string) => void;
}

export function DuckTable({ ducks, onEdit, onDelete }: DuckTableProps) {
  return (
    <table className="duck-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Color</th>
          <th>Size</th>
          <th>Price</th>
          <th>Quantity</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {ducks.map((duck) => (
          <tr key={duck.id}>
            <td>{duck.id}</td>
            <td>{duck.color}</td>
            <td>{duck.size}</td>
            <td>${duck.price.toFixed(2)} USD</td>
            <td>{duck.quantity}</td>
            <td className="actions">
              <button onClick={() => onEdit(duck)} className="edit-btn">
                edit
              </button>
              <span> / </span>
              <button onClick={() => onDelete(duck.id)} className="delete-btn">
                delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
