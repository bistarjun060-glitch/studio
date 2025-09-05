"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Bot, Feather, Loader2, ShieldCheck, BarChart2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { getMortalityAnalysis } from '@/app/actions';
import type { AnalyzeMortalityTrendsOutput } from '@/ai/flows/mortality-trend-analyzer';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from '@/components/ui/chart';

const formSchema = z.object({
  flockId: z.string().min(1, 'Flock ID is required.'),
  historicalData: z.string().min(1, 'Historical data is required.'),
});

type ChartData = {
  day: string;
  mortality: number;
};

const parseHistoricalData = (data: string): ChartData[] => {
  const regex = /Day\s*(\d+)\s*:\s*(\d+)/gi;
  const matches = [...data.matchAll(regex)];
  return matches.map(match => ({
    day: `Day ${match[1]}`,
    mortality: parseInt(match[2], 10),
  }));
};

const chartConfig = {
  mortality: {
    label: 'Mortality',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;


export function MortalityAnalyzer() {
  const [analysis, setAnalysis] = useState<AnalyzeMortalityTrendsOutput | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      flockId: '',
      historicalData: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setAnalysis(null);
    setChartData([]);

    const result = await getMortalityAnalysis(values);

    if (result.success) {
      setAnalysis(result.data);
      const parsedData = parseHistoricalData(values.historicalData);
      setChartData(parsedData);
    } else {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: result.error,
      });
    }
    setLoading(false);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2 xl:grid-cols-5">
      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Feather className="w-5 h-5" />
            Mortality Data Input
          </CardTitle>
          <CardDescription>Enter flock details to analyze mortality trends.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="flockId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Flock ID</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., FL-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="historicalData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Historical Mortality Data</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Day 1: 5 deaths&#10;Day 2: 7 deaths&#10;Day 3: 6 deaths"
                        className="h-32 resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Analyze Trends'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <div className="space-y-8 xl:col-span-3">
        {loading ? (
           <div className="space-y-8">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </CardHeader>
              <CardContent>
                <Skeleton className="w-full h-48" />
              </CardContent>
            </Card>
           </div>
        ) : analysis ? (
          <div className="space-y-8">
            <Card className="bg-gradient-to-br from-card to-secondary/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-accent" />
                   AI-Powered Prediction
                </CardTitle>
                <CardDescription>Potential disease outbreaks based on your data.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/90">{analysis.prediction}</p>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-card to-secondary/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-accent" />
                  Preventative Recommendations
                </CardTitle>
                <CardDescription>Actions to protect your flock's health.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/90">{analysis.recommendations}</p>
              </CardContent>
            </Card>

            {chartData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Mortality Rate Visualization</CardTitle>
                  <CardDescription>Daily mortality count for Flock {form.getValues('flockId')}.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="w-full h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8}/>
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="dot" />}
                        />
                        <Bar dataKey="mortality" fill="var(--color-mortality)" radius={4} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <Card className="flex flex-col items-center justify-center text-center xl:col-span-3 h-full min-h-[400px]">
            <CardContent className="flex flex-col items-center gap-4">
              <div className="p-4 rounded-full bg-primary/10">
                <BarChart2 className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Awaiting Analysis</h3>
              <p className="text-muted-foreground">
                Enter your flock's mortality data to generate predictions and recommendations.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
