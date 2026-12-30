"use client";

import summeryApi from "../../../../common/summeryApi.js";
import Axios from "../../../../utils/Axios.js";
import { ui } from "../../../../components/admin/ui";
import { read, useAdmin } from "../../../../components/admin/store";

export default function PricingPage() {
  const { price, error, run } = useAdmin();

  return (
    <>
      <h1 className={ui.h1}>Pricing</h1>
      {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
      <form key={`${price?.km}-${price?.kg}`} className={`${ui.card} ${ui.row}`} onSubmit={(e) => {
        const d = read(e);
        run(() => Axios.put(summeryApi.updatePricing.url, { pricePerKm: Number(d.km), pricePerKg: Number(d.kg) }));
      }}>
        <label>Price per km <input className={ui.input} name="km" type="number" min="0.01" step="0.01" defaultValue={price?.km} required /></label>
        <label>Price per kg <input className={ui.input} name="kg" type="number" min="0" step="0.01" defaultValue={price?.kg} required /></label>
        <button className={ui.btn}>Save prices</button>
        <p>{price ? `Current rule: distance × ${price.km} + weight × ${price.kg} ETB` : "No price set yet."}</p>
      </form>
    </>
  );
}