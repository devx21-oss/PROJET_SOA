const API_URL = "http://localhost:5000/api/products";

export async function getAllProducts() {
  const res = await fetch(API_URL);
  return res.json();
}
