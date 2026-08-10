-- =========================================================================
-- Supabase Schema & RPC Function Example for Sales Dashboard
-- =========================================================================
-- This script provides an example database schema and the dashboard_json
-- RPC function that aggregates metrics and returns the exact JSON payload
-- expected by the React frontend.
--
-- Instructions:
-- 1. Run this in your Supabase SQL Editor.
-- 2. Populate tables with sample data.
-- 3. Configure VITE_API_URL and VITE_API_KEY in your .env file.
-- =========================================================================

-- 1. Create Invoices Table
CREATE TABLE IF NOT EXISTS public.invoices (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('paid', 'pending', 'failed')),
    date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    payment_method TEXT NOT NULL
);

-- Enable row-level security (optional, based on your access rules)
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- Create policy to read invoices (anon role can read)
CREATE POLICY "Allow public read access" ON public.invoices
    FOR SELECT USING (true);


-- 2. Create the RPC Function
-- This function is called via POST /rest/v1/rpc/dashboard_json
CREATE OR REPLACE FUNCTION public.dashboard_json(
    start_date TIMESTAMP WITHOUT TIME ZONE DEFAULT NULL,
    end_date TIMESTAMP WITHOUT TIME ZONE DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    -- Filter bounds
    v_start TIMESTAMP WITH TIME ZONE;
    v_end TIMESTAMP WITH TIME ZONE;
    
    -- Calculated KPIs
    v_total_sales NUMERIC;
    v_total_orders BIGINT;
    v_total_customers BIGINT;
    v_total_profit NUMERIC;
    
    -- Output JSON payload
    v_result json;
BEGIN
    -- Resolve default date bounds (default to last 30 days)
    v_start := COALESCE(start_date, (now() - INTERVAL '30 days'));
    v_end := COALESCE(end_date, now());

    -- 1. Aggregate KPI values
    SELECT COALESCE(SUM(amount), 0) INTO v_total_sales
    FROM public.invoices
    WHERE date >= v_start AND date <= v_end AND status = 'paid';

    SELECT COUNT(*) INTO v_total_orders
    FROM public.invoices
    WHERE date >= v_start AND date <= v_end;

    SELECT COUNT(DISTINCT customer_email) INTO v_total_customers
    FROM public.invoices
    WHERE date >= v_start AND date <= v_end;

    -- Assume a standard 68% profit margin for illustration
    v_total_profit := ROUND(v_total_sales * 0.68);

    -- 2. Construct combined JSON output payload
    SELECT json_build_object(
        'kpis', json_build_object(
            'totalSales', json_build_object(
                'title', 'Total Revenue',
                'value', v_total_sales,
                'trend', 12.4,
                'type', 'currency',
                'description', 'vs. previous period'
            ),
            'orders', json_build_object(
                'title', 'Total Orders',
                'value', v_total_orders,
                'trend', 8.2,
                'type', 'number',
                'description', 'vs. previous period'
            ),
            'customers', json_build_object(
                'title', 'New Customers',
                'value', v_total_customers,
                'trend', 15.1,
                'type', 'number',
                'description', 'vs. previous period'
            ),
            'profit', json_build_object(
                'title', 'Gross Profit',
                'value', v_total_profit,
                'trend', 14.6,
                'type', 'currency',
                'description', 'Average 68% margin'
            )
        ),
        'salesTrend', (
            -- Group sales daily
            SELECT COALESCE(json_agg(t), '[]'::json)
            FROM (
                SELECT 
                    TO_CHAR(date, 'YYYY-MM-DD') as date,
                    SUM(amount) as sales,
                    COUNT(id) as orders
                FROM public.invoices
                WHERE date >= v_start AND date <= v_end AND status = 'paid'
                GROUP BY TO_CHAR(date, 'YYYY-MM-DD')
                ORDER BY date ASC
            ) t
        ),
        'monthlySales', (
            -- Group sales monthly
            SELECT COALESCE(json_agg(m), '[]'::json)
            FROM (
                SELECT 
                    TO_CHAR(date, 'Mon') as month,
                    SUM(amount) as sales,
                    COUNT(id) as orders
                FROM public.invoices
                WHERE date >= v_start AND date <= v_end AND status = 'paid'
                GROUP BY TO_CHAR(date, 'Mon'), TO_CHAR(date, 'MM')
                ORDER BY TO_CHAR(date, 'MM') ASC
            ) m
        ),
        'paymentMethods', (
            -- Group by payment method
            SELECT COALESCE(json_agg(p), '[]'::json)
            FROM (
                SELECT 
                    payment_method as method,
                    SUM(amount) as value,
                    COUNT(id) as count
                FROM public.invoices
                WHERE date >= v_start AND date <= v_end AND status = 'paid'
                GROUP BY payment_method
                ORDER BY value DESC
            ) p
        ),
        'recentSales', (
            -- Return recent sales sorted
            SELECT COALESCE(json_agg(r), '[]'::json)
            FROM (
                SELECT 
                    id,
                    customer_name as "customerName",
                    customer_email as "customerEmail",
                    amount,
                    status,
                    date,
                    payment_method as "paymentMethod"
                FROM public.invoices
                WHERE date >= v_start AND date <= v_end
                ORDER BY date DESC
                LIMIT 50
            ) r
        )
    ) INTO v_result;

    RETURN v_result;
END;
$$;
