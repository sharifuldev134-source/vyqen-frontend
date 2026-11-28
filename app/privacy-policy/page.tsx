import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy | VYQEN",
  description: "How VYQEN collects, uses and protects your information.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      eyebrow="Your Data"
      title="Privacy Policy"
      intro="We only collect what we need to deliver your order and support you. We never sell your information."
      updated="November 2026"
      sections={[
        {
          title: "Information we collect",
          body: (
            <>
              <p>When you place an order or contact us, we collect:</p>
              <ul>
                <li>Your name, phone number and (optionally) email address</li>
                <li>Your delivery address and city</li>
                <li>Order details and any notes you add</li>
              </ul>
            </>
          ),
        },
        {
          title: "How we use it",
          body: (
            <ul>
              <li>To process, deliver and confirm your order</li>
              <li>To contact you about your order, returns or support requests</li>
              <li>To improve our products and website</li>
            </ul>
          ),
        },
        {
          title: "Sharing your information",
          body: (
            <p>
              We share your name, phone number and address only with our delivery partners so they can deliver your
              parcel. We do not sell or rent your personal information to anyone.
            </p>
          ),
        },
        {
          title: "Cart, wishlist & browser storage",
          body: (
            <p>
              Your cart and wishlist are saved in your own browser so they stay when you come back. You can clear them
              any time by clearing your browser data.
            </p>
          ),
        },
        {
          title: "Your rights",
          body: (
            <p>
              You can ask us to view, correct or delete the personal information we hold about you. Just contact us on
              WhatsApp or email.
            </p>
          ),
        },
      ]}
    />
  );
}
