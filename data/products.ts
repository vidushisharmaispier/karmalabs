import { productServices, type Service } from "./services";

/**
 * Software products. They share routes with services
 * (/services/<slug>) but are presented as products.
 */
export const products: Service[] = productServices;

export const productsIntro = {
  title: "Software for Telegram advertising operations.",
  text: "Three tools that take the repetitive work out of Telegram Ads: finding channels, funding campaigns and preparing accounts.",
};
