export type createPackageData = {
  typeName: string[];
  restaurantcategoryName: string[];
  beautycategoryName: string[];
  recreationalcategoryName: string[];
};

// آبجکت دیتا که گزینه‌های چندتایی را به صورت آرایه نگه می‌دارد
export const createPackageData: createPackageData = {
  typeName: [
    "محاسبه قیمت با تخفیف",
    "محاسبه درآمد شریک تجاری",
    "محاسبه درصد کمیسیون",
  ],
  restaurantcategoryName: ["فست فود", "صبحانه", "سالاد"],
  beautycategoryName: ["اموزش", "ترمیم", "کاشت"],
  recreationalcategoryName: ["ورزش های رزمی", "تیراندازی و تیروکمان", "لاغری"],
};
