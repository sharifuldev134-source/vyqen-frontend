import type { Metadata } from "next";
import { SettingPolicyPage } from "@/components/SettingPolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy | VYQEN",
  description: "How VYQEN collects, uses and protects your information.",
};

export default function PrivacyPolicyPage() {
  return (
    <SettingPolicyPage
      type="privacy"
      eyebrow="Your Data"
      title="Privacy Policy"
      intro="We only collect what we need to deliver your order and support you. We never sell your information."
    />
  );
}
