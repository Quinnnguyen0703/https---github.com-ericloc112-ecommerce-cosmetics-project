async function selectProducts() {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY

  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error('Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY before running this file.')
  }

  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(supabaseUrl, supabasePublishableKey)
  const { data, error } = await supabase.from('accounts').select('*')

  if (error) {
    throw new Error(`Could not select from Bookings: ${error.message}`)
  }

  if (data.length > 0) {
    console.log(data)
  } else {
    console.log('ko có data')
  }
}

selectProducts().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})