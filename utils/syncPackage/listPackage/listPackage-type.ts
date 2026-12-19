//------------------PACKAGE SEARCH RESPONSE---------------------------

export type PackageSearchResponse = {
  total_entries: number;
  data: Array<{
    id: string;
    type: string;
    attributes: {
      package_type: string;
      updated_at: string;
      external_media_label: string | null;
      external_media_content_url: string | null;
      v3_id: number | null;
      name: string;
      commission: number;
      count: number | null;
      workflow_state: string;
      created_at: string;
      discount_price: string;
      available_states: Array<{ value: string; translate: string }>;
      dynamic_attributes: {
        max_sellable_qty_per_user: string | null;
      };
      status: string;
      sort_order: number | null;
      remain_coupons: number | null;
      show_on_site: {
        is_show: boolean;
        reason: string;
      };
      price: number;
      service: string;
      category: string;
      sales_agent: { id: number; name: string } | null;
      images: any[];
      business: {
        id: number;
        name: string;
      };
      state_translation: string;
      workflow_state_translate: string;
      boosting_sales_agent: { id: number; name: string } | null;
      is_fraud_checked: boolean;
      is_modified_by_merchant: boolean;
      status_translation: string;
      sold_coupons_count: number;
    };
  }>;
};
