import { useEffect, useRef } from "react";

interface Props {
  buttonId: string;
  className?: string;
}

/**
 * Razorpay hosted Payment Button.
 * Razorpay's script must be appended inside a <form> via DOM (not JSX)
 * because React strips inline <script> tags.
 */
const RazorpayButton = ({ buttonId, className }: Props) => {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    // Avoid duplicate injection on re-render
    if (form.querySelector("script[data-payment_button_id]")) return;

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/payment-button.js";
    script.async = true;
    script.setAttribute("data-payment_button_id", buttonId);
    form.appendChild(script);

    return () => {
      // cleanup on unmount
      form.innerHTML = "";
    };
  }, [buttonId]);

  return <form ref={formRef} className={className} />;
};

export default RazorpayButton;
