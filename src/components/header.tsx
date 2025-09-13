import { CryptoLogo } from "@/components/icons/crypto-logo";

export function Header() {
  return (
    <header className="flex flex-col items-center text-center">
      <div className="flex items-center gap-4">
        <CryptoLogo className="h-12 w-12 text-primary" />
        <h1 className="font-headline text-4xl font-bold tracking-tighter text-primary sm:text-5xl md:text-6xl">
          CryptoCalc Pro
        </h1>
      </div>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        A comprehensive suite of cryptocurrency calculators. Convert currencies,
        calculate mining profitability, and discover trending coins.
      </p>
    </header>
  );
}
