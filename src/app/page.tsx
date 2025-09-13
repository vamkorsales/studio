'use client';

import { useState } from 'react';
import { CapitalGainsCalculatorTab } from '@/components/capital-gains-calculator-tab';
import { CompoundingCalculatorTab } from '@/components/compounding-calculator-tab';
import { ConverterTab } from '@/components/converter-tab';
import { DcaCalculatorTab } from '@/components/dca-calculator-tab';
import { FutureValueCalculatorTab } from '@/components/future-value-calculator-tab';
import { Header } from '@/components/header';
import { IncomeTaxCalculatorTab } from '@/components/income-tax-calculator-tab';
import { MiningCalculatorTab } from '@/components/mining-calculator-tab';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  Calculator,
  Combine,
  FileOutput,
  Gauge,
  LineChart,
  Percent,
  TrendingUp,
} from 'lucide-react';
import { CryptoLogo } from '@/components/icons/crypto-logo';

const tools = [
  { id: 'converter', label: 'Converter', icon: Combine },
  { id: 'mining', label: 'Mining', icon: Gauge },
  { id: 'dca', label: 'DCA', icon: LineChart },
  { id: 'future', label: 'Future Value', icon: TrendingUp },
  { id: 'compounding', label: 'Compounding', icon: Calculator },
  { id: 'gains', label: 'Capital Gains', icon: FileOutput },
  { id: 'tax', label: 'Income Tax', icon: Percent },
];

export default function Home() {
  const [activeTool, setActiveTool] = useState('converter');

  const renderContent = () => {
    switch (activeTool) {
      case 'converter':
        return <ConverterTab />;
      case 'mining':
        return <MiningCalculatorTab />;
      case 'dca':
        return <DcaCalculatorTab />;
      case 'future':
        return <FutureValueCalculatorTab />;
      case 'compounding':
        return <CompoundingCalculatorTab />;
      case 'gains':
        return <CapitalGainsCalculatorTab />;
      case 'tax':
        return <IncomeTaxCalculatorTab />;
      default:
        return <ConverterTab />;
    }
  };

  return (
    <>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <CryptoLogo className="size-6 text-primary" />
            <span className="text-lg font-semibold text-primary">
              CryptoCalc Pro
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {tools.map((tool) => (
              <SidebarMenuItem key={tool.id}>
                <SidebarMenuButton
                  onClick={() => setActiveTool(tool.id)}
                  isActive={activeTool === tool.id}
                  tooltip={tool.label}
                >
                  <tool.icon />
                  <span>{tool.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex min-h-screen w-full flex-col items-center p-4 sm:p-8 md:p-12">
          <div className="flex w-full items-center justify-between">
            <Header />
            <div className="md:hidden">
              <SidebarTrigger />
            </div>
          </div>

          <main className="mt-8 w-full max-w-4xl">{renderContent()}</main>
        </div>
      </SidebarInset>
    </>
  );
}
