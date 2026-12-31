import ProductPicture from "./ProductPicture";
export default function ProductTable({
  products,
  role,
  handleEdit,
  handleDelete,
}) {
  if (!products.length) return <p>No products to display.</p>;
  return (
    <div className="product-grid">
      {products.map((product) => (
        <article key={product.id} className="product-card">
          <ProductPicture product={product} />
          <h3>{product.name}</h3>
          <p>
            {product.category} · ₹{product.price} each
          </p>
          <p>
            {product.quantity} units · ₹
            {(product.quantity * product.price).toFixed(2)} total
          </p>
          <strong
            style={{ color: product.quantity < 5 ? "#d76634" : "#119881" }}
          >
            {product.quantity <= 0
              ? "Out of stock"
              : product.quantity < 5
                ? "Low stock"
                : "In stock"}
          </strong>
          {role === "admin" && (
            <div>
              <button onClick={() => handleEdit(product)}>Edit</button>
              <button onClick={() => handleDelete(product.id)}>Delete</button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
