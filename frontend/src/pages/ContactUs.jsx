import {
  CheckCircle,
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Shield,
  Users,
} from "lucide-react";
import InquiryForm from "../components/InquiryForm";
import Heading from "../components/ui/Heading";
import Section from "../components/ui/Section";
import SeoHead from "../seo/SeoHead";
import { breadcrumbSchema } from "../seo/schema";

const contactOptions = [
  {
    icon: Phone,
    label: "Call Us",
    value: "+91 70303 06620",
    href: "tel:+917030306620",
    text: "Mon - Sun, 9AM - 9PM IST",
  },
  {
    icon: Mail,
    label: "Email Us",
    value: "info@citraveller.com",
    href: "mailto:info@citraveller.com",
    text: "We reply within a few hours",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "+91 70303 06620",
    href: "https://wa.me/917030306620",
    text: "Chat with us instantly",
  },
  {
    icon: MapPin,
    label: "Visit Us",
    value: "India",
    text: "Serving travellers worldwide",
  },
];

const trustItems = [
  { icon: Shield, text: "100% secure and transparent bookings" },
  { icon: Clock, text: "Reply guaranteed within 2 hours" },
  { icon: Users, text: "5000+ happy travellers and counting" },
  { icon: CheckCircle, text: "Custom itineraries planned by experts" },
];

const socialLinks = [
  {
    icon: Instagram,
    label: "Instagram",
    href: "https://www.instagram.com/citravellerglobe/",
  },
  {
    icon: Facebook,
    label: "Facebook",
    href: "https://www.facebook.com/CITraveller/",
  },
  {
    icon: Linkedin,
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/celebrate-india-traveller",
  },
];

function ContactLink({ href, children }) {
  if (!href) {
    return <strong>{children}</strong>;
  }

  return (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function ContactUs() {
  return (
    <div className="contact-page">
      <SeoHead
        title="Contact CITraveller — Plan Your Custom Holiday"
        description="Reach CITraveller by phone, WhatsApp, or enquiry form for customized India and international tour packages, itineraries, and quotes."
        path="/contact"
        imageAlt="Contact CITraveller Travel Experts"
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact Us", path: "/contact" },
          ]),
        ]}
      />
      <Section variant="white" className="contact-hero-section">
        <div className="contact-hero">
          <Heading
            as="h1"
            align="center"
            eyebrow="Get In Touch"
            title="Let's Plan Your Next Journey"
            subtitle="Have questions or need a customized itinerary? Our travel experts are ready to help you plan it clearly, quickly, and with care."
          />
        </div>
      </Section>

      <Section variant="white" className="contact-options-section">
        <div className="contact-option-grid">
          {contactOptions.map(({ icon: Icon, label, value, href, text }) => (
            <article className="contact-option-card premium-card" key={label}>
              <span className="contact-option-icon" aria-hidden="true">
                <Icon size={22} />
              </span>
              <p>{label}</p>
              <ContactLink href={href}>{value}</ContactLink>
              <small>{text}</small>
            </article>
          ))}
        </div>
      </Section>

      <Section variant="white" className="contact-plan-section">
        <div className="contact-plan-layout">
          <article className="contact-form-card premium-card">
            <Heading
              eyebrow="Free Travel Plan"
              title="Get Your Free Travel Plan"
              subtitle="Share the same trip details used in our Plan Trip form and our experts will craft a personalized itinerary for you."
            />
            <InquiryForm />
          </article>

          <aside className="contact-sidebar">
            <div className="contact-trust-card">
              <h3>Trusted by Travelers Across India & Globally</h3>
              <div className="contact-trust-list">
                {trustItems.map(({ icon: Icon, text }) => (
                  <span key={text}>
                    <Icon size={18} aria-hidden="true" />
                    {text}
                  </span>
                ))}
              </div>
            </div>

            <div className="contact-social-card premium-card">
              <h3>Follow Our Journey</h3>
              <div className="contact-social-list">
                {socialLinks.map(({ icon: Icon, label, href }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                    <span aria-hidden="true">
                      <Icon size={19} />
                    </span>
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </div>
  );
}
