import EnquiryForm from "@/components/EnquiryForm";
import ContactInfo from "@/components/ContactInfo";

export const metadata = {
  title: "Contact Us — Yugika Foods Private Limited",
  description:
    "Get in touch with Yugika Foods Private Limited. Whether you're a customer, distributor, retailer, or business partner, our team is here to assist you.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="flex min-h-[100svh] items-center bg-cream px-4 pb-6 pt-28 sm:px-6 sm:pt-32 lg:px-10 lg:pb-6 lg:pt-32">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-gold-deep">Contact Us</p>
          <h1 className="mt-3 font-display text-4xl leading-tight text-pine-900 sm:text-5xl">
            Get in <span className="italic text-gold-deep">Touch.</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/70 sm:text-base">
            We&apos;d love to hear from you. Whether you&apos;re a customer, distributor, retailer, or business partner, our team is here to assist you.
          </p>

          <div className="mt-6">
            <ContactInfo />
          </div>
        </div>

        <EnquiryForm compact />
      </div>
    </div>
  );
}
