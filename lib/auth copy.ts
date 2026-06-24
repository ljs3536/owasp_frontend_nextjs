export async function postAuthLogin(id: string, password: string) {
   const formData = new FormData();

   formData.append('id', id);
   formData.append('password', password);

   console.log('Posting usage application with id:', formData.get('id'));
   const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
      },
      body: JSON.stringify({
         id,
         password,
      }),
   });

   console.log('status:', res.status);
   console.log('statusText:', res.statusText);

   if (!res.ok) {
      const errorText = await res.text();

      console.error(errorText);

      throw new Error(errorText);
   }

   return res.json();
}
