"use client";

import { read, useAdmin } from "../../../../components/admin/store";
import { ui } from "../../../../components/admin/ui";

export default function PricingPage() {
  const { price, setPrice } = useAdmin();

  return (
    <>
      <h1 className={ui.h1}>Pricing</h1>
          <form className={`${ui.card} ${ui.row}`} onSubmit={(e) => { const d = read(e); setPrice({ km: +d.km, kg: +d.kg }); }}>
            <label>Price per km <input className={ui.input} name="km" type="number" min="0.01" step="0.01" defaultValue={price.km} required /></label>
            <label>Price per kg <input className={ui.input} name="kg" type="number" min="0" step="0.01" defaultValue={price.kg} required /></label>
            <button className={ui.btn}>Save prices</button>
            <p>Current rule: distance × {price.km} + weight × {price.kg} ETB</p>
          </form>
    </>
  );
}