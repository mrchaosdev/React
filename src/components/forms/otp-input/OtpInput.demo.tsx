import { OtpInput } from "./OtpInput";

const check = (code: string) => new Promise<boolean>((resolve) => setTimeout(() => resolve(code === "123456"), 500));

export default function OtpInputDemo() {
  return <OtpInput label="Try 123456, or anything else" onComplete={check} />;
}
