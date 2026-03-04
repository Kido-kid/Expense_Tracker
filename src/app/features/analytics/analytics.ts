import { Component, computed, effect, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as d3 from 'd3';
import { ExpenseService } from '../../core/services/expense/expense.service';
import { ExpenseCategory } from '../../core/models/expense.model';

@Component({
  selector: 'app-analytics',
  imports: [CommonModule],
  templateUrl: './analytics.html',
  styleUrl: './analytics.scss',
})
export class Analytics {
  private expenseService = inject(ExpenseService);
  
  pieChart = viewChild<ElementRef>('pieChart');
  barChart = viewChild<ElementRef>('barChart');

  selectedYear = input<number | null>(null);
  showYearFilter = input<boolean>(true);
  internalYear = signal(new Date().getFullYear());
  expenses = this.expenseService.expenses;

  currentYear = computed(() => this.selectedYear() ?? this.internalYear());

  availableYears = computed(() => {
    const years = new Set(this.expenses().map(e => new Date(e.date).getFullYear()));
    return Array.from(years).sort((a, b) => b - a);
  });

  filteredExpenses = computed(() => {
    return this.expenses().filter(e => new Date(e.date).getFullYear() === this.currentYear());
  });

  categoryData = computed(() => {
    const categoryTotals = new Map<ExpenseCategory, number>();
    
    this.filteredExpenses()
      .filter(e => e.type === 'expense')
      .forEach(e => {
        const current = categoryTotals.get(e.category) || 0;
        categoryTotals.set(e.category, current + e.amount);
      });

    return Array.from(categoryTotals, ([category, amount]) => ({ category, amount }));
  });

  incomeVsExpense = computed(() => {
    const income = this.filteredExpenses()
      .filter(e => e.type === 'income')
      .reduce((sum, e) => sum + e.amount, 0);
    
    const expense = this.filteredExpenses()
      .filter(e => e.type === 'expense')
      .reduce((sum, e) => sum + e.amount, 0);

    return [
      { type: 'Income', amount: income },
      { type: 'Expense', amount: expense }
    ];
  });

  constructor() {
    effect(() => {
      const pieEl = this.pieChart()?.nativeElement;
      const categoryData = this.categoryData();
      if (pieEl) {
        this.renderPieChart(pieEl, categoryData);
      }
    });

    effect(() => {
      const barEl = this.barChart()?.nativeElement;
      const incomeExpenseData = this.incomeVsExpense();
      if (barEl) {
        this.renderBarChart(barEl, incomeExpenseData);
      }
    });
  }

  private renderPieChart(element: HTMLElement, data: { category: string; amount: number }[]) {
    d3.select(element).selectAll('*').remove();

    const containerWidth = element.offsetWidth || 400;
    const width = Math.min(containerWidth, 400);
    const height = Math.min(containerWidth, 400);
    const radius = Math.min(width, height) / 2 - 20;

    const svg = d3.select(element)
      .append('svg')
      .attr('width', '100%')
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('role', 'img')
      .attr('aria-label', 'Pie chart showing expense distribution by category')
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const color = d3.scaleOrdinal()
      .domain(data.map(d => d.category))
      .range(d3.schemeSet2);

    const pie = d3.pie<{ category: string; amount: number }>()
      .value(d => d.amount);

    const arc = d3.arc<d3.PieArcDatum<{ category: string; amount: number }>>()
      .innerRadius(0)
      .outerRadius(radius);

    const arcs = svg.selectAll('arc')
      .data(pie(data))
      .enter()
      .append('g');

    arcs.append('path')
      .attr('d', arc)
      .attr('fill', d => color(d.data.category) as string)
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .transition()
      .duration(750)
      .attrTween('d', function(d) {
        const interpolate = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
        return function(t) {
          return arc(interpolate(t)) || '';
        };
      });

    arcs.append('text')
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('fill', 'white')
      .text(d => d.data.category);
  }

  private renderBarChart(element: HTMLElement, data: { type: string; amount: number }[]) {
    d3.select(element).selectAll('*').remove();

    const containerWidth = element.offsetWidth || 500;
    const margin = { top: 20, right: 30, bottom: 40, left: 60 };
    const width = Math.min(containerWidth, 500) - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const svg = d3.select(element)
      .append('svg')
      .attr('width', '100%')
      .attr('height', height + margin.top + margin.bottom)
      .attr('viewBox', `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
      .attr('role', 'img')
      .attr('aria-label', 'Bar chart comparing income versus expenses')
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
      .domain(data.map(d => d.type))
      .range([0, width])
      .padding(0.3);

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.amount) || 0])
      .range([height, 0]);

    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .attr('aria-label', 'X-axis showing transaction types');

    svg.append('g')
      .call(d3.axisLeft(y))
      .attr('aria-label', 'Y-axis showing amounts');

    const color = d3.scaleOrdinal()
      .domain(['Income', 'Expense'])
      .range(['#2ecc71', '#e74c3c']);

    svg.selectAll('rect')
      .data(data)
      .enter()
      .append('rect')
      .attr('x', d => x(d.type) || 0)
      .attr('width', x.bandwidth())
      .attr('fill', d => color(d.type) as string)
      .attr('y', height)
      .attr('height', 0)
      .transition()
      .duration(750)
      .attr('y', d => y(d.amount))
      .attr('height', d => height - y(d.amount));

    svg.selectAll('text.label')
      .data(data)
      .enter()
      .append('text')
      .attr('class', 'label')
      .attr('x', d => (x(d.type) || 0) + x.bandwidth() / 2)
      .attr('y', d => y(d.amount) - 5)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('fill', 'var(--text-primary)')
      .text(d => `$${d.amount.toFixed(0)}`);
  }
}
