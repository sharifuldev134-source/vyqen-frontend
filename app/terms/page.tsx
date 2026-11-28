import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | VYQEN",
  description: "The terms for ordering from VYQEN.",
};

export default function TermsPage() {
  return (
    <PolicyPage
      eyebrow="The Fine Print"
      title="Terms & Conditions"
      intro="By placing an order on VYQEN, you agree to the terms below. Please read them before ordering."
      updated="November 2026"
      sections={[
        {
          title: "Orders",
          body: (
            <p>
              After you place an order, we will call or message you to confirm it. We may cancel an order if the
              product is out of stock, the details are incorrect, or we cannot reach you.
            </p>
          ),
        },
        {
          title: "Prices & payment",
          body: (
            <p>
              All prices are in Bangladeshi Taka (৳). Prices and availability may change without notice, but the price
              shown when you place your order is the price you pay.
            </p>
          ),
        },
        {
          title: "Delivery",
          body: (
            <ul>
              <li>Inside Dhaka: 60৳, usually within 24–48 hours</li>
              <li>Outside Dhaka: 120৳, usually within 2–3 days</li>
              <li>Delivery times may be longer during holidays or bad weather</li>
            </ul>
          ),
        },
        {
          title: "Handmade & 3D-printed products",
          body: (
            <p>
              Our lamps and stands are made in small batches and 3D printed layer by layer. Small differences in
              colour, texture or layer lines are part of the process and are not defects. Product photos may look
              slightly different on different screens.
            </p>
          ),
        },
        {
          title: "Safe use",
          body: (
            <p>
              Use lamps with the correct bulb and voltage, keep them away from water, and don&apos;t leave them on
              unattended for long periods. We are not responsible for damage caused by misuse.
            </p>
          ),
        },
        {
          title: "Returns",
          body: (
            <p>
              Returns and refunds follow our{" "}
              <Link href="/return-policy" className="text-orange-400 hover:text-orange-300 underline underline-offset-4">
                Return Policy
              </Link>
              .
            </p>
          ),
        },
        {
          title: "Changes to these terms",
          body: <p>We may update these terms from time to time. The latest version will always be on this page.</p>,
        },
      ]}
    />
  );
}
