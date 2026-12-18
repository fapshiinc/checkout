export function CheckoutInlineAlert({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-[5px] bg-danger-soft px-3.5 py-3 text-sm leading-relaxed text-danger"
    >
      {message}
    </p>
  );
}
