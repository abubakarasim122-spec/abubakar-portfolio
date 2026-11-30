import { createClient } from "@supabase/supabase-js";

const [email, password] = process.argv.slice(2);
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!email || !password) {
  console.error("Usage: npm run create:hr -- hr@example.com 'strong-password'");
  process.exit(1);
}

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in .env.local.",
  );
  process.exit(1);
}

if (password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let userId;
const { data: created, error: createError } =
  await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

if (createError) {
  const { data: users, error: listError } = await supabase.auth.admin.listUsers({
    perPage: 1000,
  });
  const existing = users?.users.find(
    (user) => user.email?.toLowerCase() === email.toLowerCase(),
  );

  if (listError || !existing) {
    console.error(createError.message);
    process.exit(1);
  }
  userId = existing.id;
} else {
  userId = created.user.id;
}

const { error: roleError } = await supabase
  .from("hr_users")
  .insert({ user_id: userId });

if (roleError) {
  console.error(roleError.message);
  process.exit(1);
}

console.log(`HR user ready: ${email} (${userId})`);
