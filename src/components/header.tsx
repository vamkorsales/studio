export function Header() {
  return (
    <header className="flex flex-col items-start text-left">
      <h1 className="font-headline text-4xl font-bold tracking-tighter text-primary sm:text-5xl md:text-6xl">
        CryptoCalc Pro
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        A comprehensive suite of cryptocurrency calculators. Convert currencies,
        calculate mining profitability, and discover trending coins.
      </p>
    </header>
  );
}
