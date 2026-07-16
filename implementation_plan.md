# Backend Debugging Report: `/api/enquiry` Endpoint

## 1. Inspect the `/api/enquiry` endpoint
The `/api/enquiry` endpoint receives a POST request from the website contact form, validates it using `NEXUS_API_SECRET`, and then attempts to interact with the Supabase database via the REST API to create clients and leads.

## 2. Identify the exact query used to locate the administrator profile
The exact query used to find the administrator is:
```javascript
const profiles = await supabaseFetch('/rest/v1/profiles?select=id&order=created_at.asc&limit=1');
```

## 3. Determine which table is being queried
The query targets the `public.profiles` table.

## 4. Identify every condition used in the query
The query currently has **no filtering conditions** (e.g., `role = 'admin'`). It relies purely on:
- `order=created_at.asc` (ascending order by creation time)
- `limit=1` (taking the first result)
It assumes that the very first profile created in the system belongs to the administrator.

## 5. Compare those conditions with the actual database schema
Looking at the `public.profiles` schema:
```sql
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT NOT NULL,
    full_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE ...
);
```
There is no `role`, `is_admin`, or `user_type` column in `profiles`. Using the oldest profile is the only way to identify the "owner" without adding new columns or hardcoding an ID.

**HOWEVER, the critical issue is Row Level Security (RLS).**
The schema defines this policy:
`CREATE POLICY "Allow individual read/write profiles" ON public.profiles FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);`

Because the website contact form is unauthenticated, the `/api/enquiry` endpoint sends the request using the `SUPABASE_ANON_KEY`. Supabase evaluates the RLS policy, sees that the request is anonymous, and **blocks the read operation**. The query returns an empty array `[]` not because the profile is missing, but because access is denied.

## 6 & 7. Fix the query & initialization without hardcoding IDs
To bypass RLS and allow the backend to read the profiles table and create leads securely, the backend **must** use the `SUPABASE_SERVICE_ROLE_KEY` instead of the anonymous key.

I have updated the initialization process in `api/enquiry.js` to:
1. Dynamically require `process.env.SUPABASE_SERVICE_ROLE_KEY`.
2. Use this key for all Supabase REST API calls.
3. If the key is missing, it will clearly state this requirement instead of failing with a generic "No profile found" error.

## 8. Return a clear error if no administrator exists
The code has been updated to return:
`500 Internal Server Error: SUPABASE_SERVICE_ROLE_KEY environment variable is missing. This is required for the backend to bypass Row Level Security and interact with the database.`
And if the key is provided but the table is truly empty:
`500 Internal Server Error: No administrator user profile found in database. Please ensure the admin account is fully set up.`

## 9. Next Steps for End-to-End Testing
Because you requested no more SQL and wanted a backend fix, I have updated the backend code to strictly require the Service Role Key (which is the standard Supabase way for backend APIs to bypass RLS). 

To test this end-to-end:
1. Add `SUPABASE_SERVICE_ROLE_KEY` to your Vercel Environment Variables (found in your Supabase Dashboard under Settings > API).
2. Redeploy the application.
3. Test the contact form.

*I am now deploying this updated backend to Vercel.*
