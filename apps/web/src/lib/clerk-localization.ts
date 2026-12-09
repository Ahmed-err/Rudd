import { arSA } from "@clerk/localizations";

// Clerk's Arabic pack leaves input placeholders in English and misspells the sign-up title.
export const clerkArabic: typeof arSA = {
  ...arSA,
  formFieldInputPlaceholder__emailAddress: "أدخل بريدك الإلكتروني",
  formFieldInputPlaceholder__emailAddress_username: "البريد الإلكتروني أو اسم المستخدم",
  formFieldInputPlaceholder__password: "أدخل كلمة المرور",
  formFieldInputPlaceholder__firstName: "الاسم الأول",
  formFieldInputPlaceholder__lastName: "الاسم الأخير",
  formFieldInputPlaceholder__organizationName: "اسم النشاط التجاري",
  signUp: {
    ...arSA.signUp,
    start: { ...arSA.signUp?.start, title: "إنشاء حساب جديد", subtitle: "مرحباً! أدخل بياناتك للبدء." },
  },
  signIn: {
    ...arSA.signIn,
    start: { ...arSA.signIn?.start, title: "تسجيل الدخول إلى رد", subtitle: "أهلاً بعودتك! سجّل الدخول للمتابعة." },
  },
};
