import { useState, useEffect } from "react";
import styled, { keyframes, css } from "styled-components";
import { buildWhatsAppUrl, trackContact } from "../utils/tracking";

const pulse = keyframes`
  0%   { box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.5); }
  70%  { box-shadow: 0 0 0 12px rgba(37, 211, 102, 0); }
  100% { box-shadow: 0 0 0 0 rgba(37, 211, 102, 0); }
`;

const slideIn = keyframes`
  from { opacity: 0; transform: translateY(20px) scale(0.8); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
`;

const Wrapper = styled.div`
  position: fixed;
  bottom: 24px;
  right: 20px;
  z-index: 900;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  animation: ${slideIn} 0.4s ease forwards;

  @media (max-width: 768px) {
    bottom: 16px;
    right: 14px;
    display: ${({ $hideOnMobile }) => ($hideOnMobile ? "none" : "flex")};
  }
`;

const Tooltip = styled.div`
  background: #fff;
  color: #1a1a1a;
  font-size: 13px;
  font-weight: 500;
  padding: 8px 14px;
  border-radius: 20px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.12);
  white-space: nowrap;
  pointer-events: none;
  transition: opacity 0.2s, transform 0.2s;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transform: ${({ $visible }) => ($visible ? "translateX(0)" : "translateX(8px)")};

  @media (max-width: 768px) {
    display: none;
  }
`;

const Button = styled.a`
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #25D366;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  text-decoration: none;
  animation: ${pulse} 2.5s ease-in-out infinite;
  transition: transform 0.2s, background 0.2s;

  &:hover {
    transform: scale(1.1);
    background: #20c45a;
  }

  svg {
    width: 28px;
    height: 28px;
    fill: #fff;
  }
`;

export default function WhatsAppButton({ hideOnMobile = false }) {
  const [visible, setVisible]         = useState(false);
  const [tooltip, setTooltip]         = useState(false);

  useEffect(() => {
    // Show after 2 seconds
    const t = setTimeout(() => setVisible(true), 2000);
    // Show tooltip after 3.5 seconds, hide after 6s
    const t2 = setTimeout(() => setTooltip(true), 3500);
    const t3 = setTimeout(() => setTooltip(false), 6000);
    return () => { clearTimeout(t); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  if (!visible) return null;

  const href = buildWhatsAppUrl({ pageUrl: typeof window !== "undefined" ? window.location.href : "" });

  return (
    <Wrapper $hideOnMobile={hideOnMobile}>
      <Tooltip $visible={tooltip}>Chat with us on WhatsApp 👋</Tooltip>
      <Button
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        onClick={() => trackContact({ channel: "floating_whatsapp", contentName: document.title })}
        onMouseEnter={() => setTooltip(true)}
        onMouseLeave={() => setTooltip(false)}
      >
        {/* Official WhatsApp icon SVG */}
        <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.737 5.476 2.027 7.782L0 32l8.469-2.001A15.93 15.93 0 0016 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.267 13.267 0 01-6.747-1.841l-.484-.287-5.027 1.188 1.213-4.893-.315-.503A13.227 13.227 0 012.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.27-9.878c-.398-.199-2.355-1.162-2.72-1.295-.365-.133-.631-.199-.897.199-.266.398-1.029 1.295-1.261 1.561-.232.266-.465.299-.863.1-.398-.199-1.681-.619-3.203-1.977-1.184-1.057-1.983-2.362-2.215-2.76-.232-.398-.025-.613.174-.811.179-.178.398-.465.597-.698.199-.233.266-.399.398-.665.133-.266.066-.499-.033-.698-.1-.199-.897-2.162-1.229-2.96-.324-.777-.653-.672-.897-.684l-.765-.013c-.266 0-.698.1-1.063.499-.365.398-1.394 1.362-1.394 3.322s1.427 3.854 1.626 4.12c.199.266 2.808 4.287 6.803 6.013.951.411 1.693.656 2.271.839.954.304 1.823.261 2.509.158.765-.114 2.355-.962 2.688-1.892.333-.93.333-1.727.233-1.892-.099-.166-.365-.266-.763-.465z"/>
        </svg>
      </Button>
    </Wrapper>
  );
}
