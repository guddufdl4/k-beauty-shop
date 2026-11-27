const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript'),assert=require('node:assert/strict');
const {NextRequest,NextResponse}=require('next/server');
function load(file,mocks){const m={exports:{}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:1,target:9}}).outputText,{exports:m.exports,module:m,require:n=>mocks[n],URL,URLSearchParams,Set,console});return m.exports;}
let client={auth:{exchangeCodeForSession:async()=>({error:null}),verifyOtp:async()=>({error:null})}};
const callback=load('src/app/auth/callback/route.ts',{
 '@/lib/supabase/server':{createClient:async()=>client}, '@/i18n/routing':{routing:{defaultLocale:'en'}},
 '@/lib/site-url':{resolveAuthEmailBaseUrl:()=> 'https://www.hmtkorea.com'},'next/server':{NextResponse}
});
(async()=>{
 for(const query of ['code=example','token_hash=example&type=email_change']){
  const response=await callback.GET(new NextRequest('https://www.hmtkorea.com/auth/callback?'+query+'&next='+encodeURIComponent('/ko/account?email_change=1')));
  const url=new URL(response.headers.get('location'));
  assert.equal(url.pathname,'/ko/account');assert.equal(url.searchParams.get('email_change'),'1');assert.equal(url.searchParams.get('verified'),'1');
 }
 for(const next of ['//example.com','/\\example.com']){
  const response=await callback.GET(new NextRequest('https://www.hmtkorea.com/auth/callback?code=example&next='+encodeURIComponent(next)));
  const url=new URL(response.headers.get('location'));assert.equal(url.origin,'https://www.hmtkorea.com');assert.equal(url.pathname,'/en/account');
 }
 const response=await callback.GET(new NextRequest('https://www.hmtkorea.com/auth/callback'));
 const html=await response.text(),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 for(const [hash,expected] of [['','/ko/account?email_change=1'],['#error=access_denied','/en/login?error=confirm']]){
  let redirected;vm.runInNewContext(script,{URL,URLSearchParams,window:{location:{origin:'https://www.hmtkorea.com',search:'?next='+encodeURIComponent('/ko/account?email_change=1'),hash,replace:value=>{redirected=value}}}});
  assert.equal(redirected,expected);
 }
 console.log('PASS PKCE and OTP preserve email-change query; external redirects blocked; first-inbox confirmation returns to account; invalid links remain errors');
 let submitted;
 const account=load('src/app/actions/account.ts',{
  'next/cache':{},'next-intl/server':{getLocale:async()=> 'ko',getTranslations:async()=>key=>key},'@/i18n/navigation':{},
  '@/lib/supabase/server':{createClient:async()=>({auth:{updateUser:async(...args)=>{submitted=args;return{error:null}}}})},
  '@/lib/supabase/service':{createPublicClient:()=>({auth:{signInWithPassword:async()=>({data:{user:{id:'owner'}},error:null}),signOut:async()=>{}}})},
  '@/lib/supabase/auth-helpers':{getSessionProfile:async()=>({user:{id:'owner',email:'current@example.com'}})},
  '@/lib/auth/signup-fields':{looksLikeEmail:()=>true},'@/lib/maintenance-server':{maintenanceActionError:async()=>null},
  '@/lib/site-url':{resolveAuthEmailBaseUrl:()=> 'https://www.hmtkorea.com'}
 });
 const form=new FormData();form.set('email','new@example.com');form.set('password','example-password');
 assert.equal((await account.changeAccountEmail({},form)).success,'emailSent');
 assert.equal(submitted[0].email,'new@example.com');const redirect=new URL(submitted[1].emailRedirectTo);
 assert.equal(redirect.pathname,'/auth/callback');assert.equal(redirect.searchParams.get('next'),'/ko/account?email_change=1');
 console.log('PASS email updates specify localized callback after current-password verification');
})().catch(error=>{console.error(error);process.exitCode=1});
