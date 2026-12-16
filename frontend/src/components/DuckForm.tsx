import { useState, useEffect } from 'react';
import { DuckColor, DuckSize } from '../types/duck';
import type { CreateDuckDto, UpdateDuckDto, Duck } from '../types/duck';

interface DuckFormProps {
  duck?: Duck;
  onSubmit: (data: CreateDuckDto | UpdateDuckDto) => void;
  onCancel: () => void;
}

export function DuckForm({ duck, onSubmit, onCancel }: DuckFormProps) {
  const [color, setColor] = useState<DuckColor>(DuckColor.RED);
  const [size, setSize] = useState<DuckSize>(DuckSize.LARGE);
  const [price, setPrice] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(0);

  useEffect(() => {
    if (duck) {
      setColor(duck.color);
      setSize(duck.size);
      setPrice(duck.price);
      setQuantity(duck.quantity);
    }
  }, [duck]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (duck) {
      onSubmit({ price, quantity });
    } else {
      onSubmit({ color, size, price, quantity });
    }
  };

  return (
    <form className="duck-form" onSubmit={handleSubmit}>
      {!duck && (
        <>
          <div className="form-group">
            <label htmlFor="color">Color:</label>
            <select
              id="color"
              value={color}
              onChange={(e) => setColor(e.target.value as DuckColor)}
              required
            >
              {Object.values(DuckColor).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="size">Size:</label>
            <select
              id="size"
              value={size}
              onChange={(e) => setSize(e.target.value as DuckSize)}
              required
            >
              {Object.values(DuckSize).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </>
      )}
      <div className="form-group">
        <label htmlFor="price">Price (USD):</label>
        <input
          id="price"
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="quantity">Quantity:</label>
        <input
          id="quantity"
          type="number"
          min="0"
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
          required
        />
      </div>
      <div className="form-actions">
        <button type="submit" className="submit-btn">
          {duck ? 'Update' : 'Add'}
        </button>
        <button type="button" onClick={onCancel} className="cancel-btn">
          Cancel
        </button>
      </div>
    </form>
  );
}
