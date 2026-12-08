CREATE OR REPLACE FUNCTION public.get_daily_summary(
    selected_date date
)
RETURNS json
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
    SELECT json_build_object(
        'donut_data',
        COALESCE(
            (
                SELECT json_agg(
                    json_build_object(
                        'category', category,
                        'total_amount', total_amount
                    )
                    ORDER BY total_amount DESC
                )
                FROM (
                    SELECT
                        t.category,
                        SUM(t.amount) AS total_amount
                    FROM public.transactions t
                    JOIN public.wallets w ON w.id = t.wallet_id
                    WHERE w.user_id = auth.uid()
                      AND t.date = selected_date
                      AND LOWER(t.category) <> 'income', 'transafer in', 'transfer out'
                    GROUP BY t.category
                ) category_totals
            ),
            '[]'::json
        ),
        'overall_total',
        COALESCE(
            (
                SELECT SUM(t.amount)
                FROM public.transactions t
                JOIN public.wallets w ON w.id = t.wallet_id
                WHERE w.user_id = auth.uid()
                  AND t.date = selected_date
                  AND LOWER(t.category) <> 'income', 'transafer in', 'transfer out'
            ),
            0
        )
    );
$$;

CREATE OR REPLACE FUNCTION public.get_weekly_summary(
    initial_date date, end_date date
)
RETURNS json
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
    SELECT json_build_object(
        'donut_data',
        COALESCE(
            (
                SELECT json_agg(
                    json_build_object(
                        'category', category,
                        'total_amount', total_amount
                    )
                    ORDER BY total_amount DESC
                )
                FROM (
                    SELECT
                        t.category,
                        SUM(t.amount) AS total_amount
                    FROM public.transactions t
                    JOIN public.wallets w ON w.id = t.wallet_id
                    WHERE w.user_id = auth.uid()
                      AND t.date >= initial_date
                      AND t.date < end_date
                      AND LOWER(t.category) <> 'income', 'transafer in', 'transfer out'
                    GROUP BY t.category
                ) category_totals
            ),
            '[]'::json
        ),
        'overall_total',
        COALESCE(
            (
                SELECT SUM(t.amount)
                FROM public.transactions t
                JOIN public.wallets w ON w.id = t.wallet_id
                WHERE w.user_id = auth.uid()
                  AND t.date >= initial_date
                  AND t.date < end_date
                  AND LOWER(t.category) <> 'income', 'transafer in', 'transfer out'
            ),
            0
        )
    );
$$;

CREATE OR REPLACE FUNCTION public.get_monthly_summary(
    selected_month int, selected_year int
)
RETURNS json
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
    SELECT json_build_object(
        'donut_data',
        COALESCE(
            (
                SELECT json_agg(
                    json_build_object(
                        'category', category,
                        'total_amount', total_amount
                    )
                    ORDER BY total_amount DESC
                )
                FROM (
                    SELECT
                        t.category,
                        SUM(t.amount) AS total_amount
                    FROM public.transactions t
                    JOIN public.wallets w ON w.id = t.wallet_id
                    WHERE w.user_id = auth.uid()
                      AND EXTRACT(MONTH FROM t.date) = selected_month
                      AND EXTRACT(YEAR FROM t.date) = selected_year
                      AND LOWER(t.category) <> 'income', 'transafer in', 'transfer out'
                    GROUP BY t.category
                ) category_totals
            ),
            '[]'::json
        ),
        'overall_total',
        COALESCE(
            (
                SELECT SUM(t.amount)
                FROM public.transactions t
                JOIN public.wallets w ON w.id = t.wallet_id
                WHERE w.user_id = auth.uid()
                  AND EXTRACT(MONTH FROM t.date) = selected_month
                  AND EXTRACT(YEAR FROM t.date) = selected_year
                  AND LOWER(t.category) <> 'income', 'transafer in', 'transfer out'
            ),
            0
        )
    );
$$;

CREATE OR REPLACE FUNCTION public.get_yearly_summary(
    selected_year int
)
RETURNS json
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
    SELECT json_build_object(
        'donut_data',
        COALESCE(
            (
                SELECT json_agg(
                    json_build_object(
                        'category', category,
                        'total_amount', total_amount
                    )
                    ORDER BY total_amount DESC
                )
                FROM (
                    SELECT
                        t.category,
                        SUM(t.amount) AS total_amount
                    FROM public.transactions t
                    JOIN public.wallets w ON w.id = t.wallet_id
                    WHERE w.user_id = auth.uid()
                      AND EXTRACT(YEAR FROM t.date) = selected_year
                      AND LOWER(t.category) <> 'income', 'transafer in', 'transfer out'
                    GROUP BY t.category
                ) category_totals
            ),
            '[]'::json
        ),
        'overall_total',
        COALESCE(
            (
                SELECT SUM(t.amount)
                FROM public.transactions t
                JOIN public.wallets w ON w.id = t.wallet_id
                WHERE w.user_id = auth.uid()
                  AND EXTRACT(YEAR FROM t.date) = selected_year
                  AND LOWER(t.category) <> 'income', 'transafer in', 'transfer out'
            ),
            0
        )
    );
$$;

CREATE OR REPLACE FUNCTION public.get_historical_total(
    selected_date date
)
RETURNS numeric
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
    WITH wallet_totals AS (
        SELECT
            COALESCE(SUM(balance), 0) AS current_total
        FROM public.wallets
        WHERE user_id = (SELECT auth.uid())
    ),

    transaction_changes AS (
        SELECT
            COALESCE(
                SUM(
                    CASE
                        WHEN LOWER(t.category) = 'income'
                            THEN t.amount
                        WHEN LOWER(t.category) = 'expense'
                            THEN -t.amount
                        ELSE 0
                    END
                ),
                0
            ) AS net_change
        FROM public.transactions t
        JOIN public.wallets w
            ON w.id = t.wallet_id
        WHERE w.user_id = (SELECT auth.uid())
          AND t.date > selected_date
    )

    SELECT
        wallet_totals.current_total - transaction_changes.net_change
    FROM wallet_totals, transaction_changes;
$$;