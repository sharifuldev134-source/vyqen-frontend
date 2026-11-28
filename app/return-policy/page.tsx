import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Return Policy | VYQEN",
  description: "How returns, replacements and refunds work at VYQEN.",
};

export default function ReturnPolicyPage() {
  return (
    <PolicyPage
      eyebrow="Customer Care"
      title="Return Policy"
      intro="Every VYQEN lamp and stand is checked before it leaves our studio. If something isn't right, we'll make it right."
      updated="November 2026"
      sections={[
        {
          title: "Check at delivery",
          body: (
            <p>
              Please open and check your parcel in front of the delivery person. If the product is damaged, broken or
              not what you ordered, you can refuse the parcel and contact us right away.
            </p>
          ),
        },
        {
          title: "Return window",
          body: (
            <p>
              You can request a return or replacement within <strong className="text-stone-100">7 days</strong> of
              receiving your order. Message us on WhatsApp or email with your order ID and clear photos or a video
              of the problem.
            </p>
          ),
        },
        {
          title: "Eligible returns",
          body: (
            <ul>
              <li>Product arrived damaged or broken</li>
              <li>Wrong product, colour or size delivered</li>
              <li>Lamp or electrical part not working on arrival</li>
              <li>Missing parts or accessories</li>
            </ul>
          ),
        },
        {
          title: "Not eligible",
          body: (
            <ul>
              <li>Damage caused by misuse, drops or wrong installation after delivery</li>
              <li>Custom or personalised orders (e.g. custom names or sizes)</li>
              <li>Products returned without original packaging and accessories</li>
              <li>Change-of-mind returns after 7 days</li>
            </ul>
          ),
        },
        {
          title: "Refunds & replacements",
          body: (
            <>
              <p>
                Once we receive and inspect the returned item, we will send a replacement or issue a refund. Refunds
                are sent via bKash, Nagad or bank transfer within 7 working days.
              </p>
              <p>
                If the return is due to our mistake, we cover the delivery cost. For other approved returns, the
                delivery charge (60৳ inside Dhaka, 120৳ outside Dhaka) is not refundable.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
