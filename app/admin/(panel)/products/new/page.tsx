import { requireAdmin } from "@/lib/auth";
import ProductForm from "../ProductForm";

export default async function NewProduct() {
  await requireAdmin();
  return (
    <>
      <h1>Add product</h1>
      <ProductForm />
    </>
  );
}
