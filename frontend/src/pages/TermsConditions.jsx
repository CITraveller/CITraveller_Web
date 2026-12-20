import { AlertTriangle, CheckCircle, FileText, RefreshCw, Scale } from "lucide-react";
import SeoHead from "../seo/SeoHead";
import { breadcrumbSchema } from "../seo/schema";

const refundSections = [
  {
    title: "Cancellations by the Customer",
    items: [
      "More than 30 days before departure: Cancellations made more than 30 days before the scheduled departure date are eligible for a full refund, minus the applicable administrative fee communicated at the time of booking.",
      "15-30 days before departure: Cancellations made 15 to 30 days before the scheduled departure date are eligible for a 50% refund of the package cost.",
      "Less than 15 days before departure: Cancellations within 15 days of the scheduled departure date are non-refundable.",
    ],
  },
  {
    title: "Cancellations Due to Weather or Political Conditions",
    items: [
      "Sightseeing and excursions are subject to weather and political conditions at the destination.",
      "Celebrate India Traveller (CITraveller) is not liable for cancellations or changes due to such conditions, and refunds may not be provided.",
    ],
  },
  {
    title: "Refund Processing",
    items: [
      "Refunds will be processed within 14 business days from the date of cancellation.",
      "Refunds will be made to the original payment method used at the time of booking.",
    ],
  },
  {
    title: "Non-Refundable Components",
    items: [
      "Train reservations, including seat or berth allocations, are the responsibility of the customer, and no refunds will be issued for cancellations related to train bookings.",
      "Any extra services arranged by the customer outside of the package are non-refundable.",
    ],
  },
];

const termsSections = [
  {
    title: "Applicability",
    items: [
      "All terms and conditions of Celebrate India Traveller (CITraveller) apply to all bookings.",
      "By booking with us, you agree to be bound by these terms.",
    ],
  },
  {
    title: "Package Inclusions",
    items: [
      "The Company is responsible only for the services explicitly charged to the guest.",
      "Any additional services not covered in the package or mentioned as suggestions are not the responsibility of the Company.",
    ],
  },
  {
    title: "Train Reservations",
    items: [
      "The Company is not responsible for train reservations or berth allocations.",
      "Customers are advised to manage train bookings independently.",
    ],
  },
  {
    title: "Weather and Political Conditions",
    items: [
      "Sightseeing and activities are subject to weather conditions and political stability at the destination.",
      "In the event of cancellations or changes due to these factors, alternative arrangements may be suggested but are not guaranteed.",
    ],
  },
  {
    title: "Itinerary Changes",
    items: [
      "Any changes requested by the customer to the itinerary will incur additional charges, payable directly to the Company.",
    ],
  },
  {
    title: "Accommodation",
    items: [
      "Hotel accommodations are based on room availability and may vary.",
      "Check-in time is at 14:00 hours, and check-out time is at 12:00 noon. Early check-in and late check-out are subject to availability.",
      "All package bookings include base-category rooms unless otherwise specified.",
      "If listed hotels are unavailable, similar alternatives will be provided, and any price difference will be advised.",
    ],
  },
  {
    title: "Package Rates",
    items: [
      "Rates apply only to the specific period, group size, and hotel category mentioned.",
      "Rates are not valid during festivals or high-peak dates. Additional charges may apply for such dates.",
    ],
  },
  {
    title: "Daily Schedule and Timing",
    items: [
      "Customers should consult their driver or local representative regarding daily schedules and transfer timings.",
      "Any missed sightseeing or transfers due to the customer's delay is the customer's responsibility.",
      "Celebrate India Traveller (CITraveller) will not provide refunds or alternative arrangements for missed activities caused by customer delay.",
    ],
  },
  {
    title: "Price Changes",
    items: [
      "The Company reserves the right to revise prices after the tour package finalization in response to increases in entrance fees, fuel costs, guide charges, taxes, or other service fees.",
      "Customers are responsible for paying any additional charges due to such increases.",
    ],
  },
  {
    title: "Liability",
    items: [
      "The Company is not liable for any personal injury, loss, or damage to any guest while on tour.",
      "The Company will not compensate for any loss or extra cost incurred by the guest during the tour.",
    ],
  },
  {
    title: "Jurisdiction",
    items: [
      "All disputes arising from bookings with Celebrate India Traveller (CITraveller) are subject to the jurisdiction of Aurangabad, India.",
    ],
  },
  {
    title: "Government Taxes",
    items: [
      "In the event of a government-mandated tax revision on travel services, customers are responsible for paying the additional tax amount.",
    ],
  },
];

function PolicySection({ title, items }) {
  return (
    <article className="terms-policy-card">
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}

export default function TermsConditions() {
  return (
    <div className="terms-page">
      <SeoHead
        title="Terms & Conditions | CITraveller"
        description="Read CITraveller's terms and conditions, refund policy, cancellation rules, and booking guidelines for all tour packages."
        path="/terms-and-conditions"
        schema={[breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Terms & Conditions", path: "/terms-and-conditions" }])]}
      />
      <section className="terms-hero">
        <div className="terms-hero-inner">
          <span>Legal</span>
          <h1>Terms & Conditions</h1>
          <p>
            Refund Policy, booking terms, package conditions, liability, and jurisdiction
            details for Celebrate India Traveller (CITraveller).
          </p>
        </div>
      </section>

      <section className="terms-content-section">
        <div className="terms-content">
          <div className="terms-notice">
            <AlertTriangle size={20} aria-hidden="true" />
            <p>
              At Celebrate India Traveller (CITraveller), we prioritize customer
              satisfaction and strive to make cancellations and refund processes as
              transparent as possible. Please review our refund policy carefully before
              making a booking.
            </p>
          </div>

          <div className="terms-section-heading">
            <RefreshCw size={24} aria-hidden="true" />
            <div>
              <h2>Refund Policy</h2>
              <p>Cancellation eligibility, refund timelines, and non-refundable components.</p>
            </div>
          </div>

          <div className="terms-policy-list">
            {refundSections.map((section) => (
              <PolicySection key={section.title} {...section} />
            ))}
          </div>

          <div className="terms-section-heading">
            <FileText size={24} aria-hidden="true" />
            <div>
              <h2>Terms and Conditions</h2>
              <p>
                These Terms and Conditions apply to all package bookings made through
                www.citraveller.com with Celebrate India Traveller (CITraveller) ("Company").
              </p>
            </div>
          </div>

          <div className="terms-policy-list">
            {termsSections.map((section, index) => (
              <PolicySection key={section.title} title={`${index + 1}. ${section.title}`} items={section.items} />
            ))}
          </div>

          <div className="terms-confirmation">
            <CheckCircle size={22} aria-hidden="true" />
            <p>
              By making a booking with CITraveller, you confirm that you have read,
              understood, and agree to these terms and conditions.
            </p>
          </div>

          <div className="terms-footer-note">
            <Scale size={18} aria-hidden="true" />
            <span>
              Questions about these terms? Email us at{" "}
              <a href="mailto:info@citraveller.com">info@citraveller.com</a>.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
