import type { Metadata } from "next";
import { SettingPolicyPage } from "@/components/SettingPolicyPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | VYQEN",
  description: "The terms for ordering from VYQEN.",
};

export default function TermsPage() {
  return (
    <SettingPolicyPage
      type="terms"
      eyebrow="The Fine Print"
      title="Terms & Conditions"
      intro="By placing an order on VYQEN, you agree to the terms below. Please read them before ordering."
    />
  );
}
