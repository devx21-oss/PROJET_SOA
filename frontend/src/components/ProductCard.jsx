export default function CardProduit({ produit }) {
  const imageUrl = produit.image
    ? `http://localhost:5000/uploads/${produit.image}`
    : "/placeholder.jpg";

  return (
    <div className="product-card">
      <img src={imageUrl} alt={produit.name} />
      <h3>{produit.name}</h3>
      <p>{produit.price} DT</p>
    </div>
  );
}
