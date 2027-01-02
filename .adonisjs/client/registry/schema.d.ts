/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractRawResponse, ExtractResponse, Method, PathWithRegistry, PatternsByMethod, RouteWithRegistry } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'
import type { routes } from './index.ts'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'recipes.index': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/recipes'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/recipes/controllers/recipe_library_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/recipes/controllers/recipe_library_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/recipes/controllers/recipe_library_controller').default['render']>>>
    }
  }
  'recipes.create': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/recipes/new'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/recipes/controllers/new_recipe_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/recipes/controllers/new_recipe_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/recipes/controllers/new_recipe_controller').default['render']>>>
    }
  }
  'recipes.store': {
    methods: ["POST"]
    pattern: '/households/:household/recipes'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/recipes/controllers/add_recipe_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/recipes/controllers/add_recipe_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/recipes/controllers/add_recipe_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/recipes/controllers/add_recipe_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/recipes/controllers/add_recipe_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'recipes.show': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/recipes/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/recipes/controllers/recipe_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/recipes/controllers/recipe_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/recipes/controllers/recipe_controller').default['render']>>>
    }
  }
  'recipes.edit': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/recipes/:id/edit'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/recipes/controllers/edit_recipe_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/recipes/controllers/edit_recipe_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/recipes/controllers/edit_recipe_controller').default['render']>>>
    }
  }
  'recipes.update': {
    methods: ["PUT"]
    pattern: '/households/:household/recipes/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/recipes/controllers/update_recipe_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/recipes/controllers/update_recipe_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/recipes/controllers/update_recipe_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/recipes/controllers/update_recipe_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/recipes/controllers/update_recipe_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'recipes.destroy': {
    methods: ["DELETE"]
    pattern: '/households/:household/recipes/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/recipes/controllers/delete_recipe_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/recipes/controllers/delete_recipe_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/recipes/controllers/delete_recipe_controller').default['execute']>>>
    }
  }
  'recipes.plan.update': {
    methods: ["PUT"]
    pattern: '/households/:household/recipes/:id/plan'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/recipes/controllers/plan_recipe_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/recipes/controllers/plan_recipe_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/recipes/controllers/plan_recipe_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/recipes/controllers/plan_recipe_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/recipes/controllers/plan_recipe_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'recipes.links.update': {
    methods: ["PUT"]
    pattern: '/households/:household/recipes/:id/links'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/recipes/controllers/link_recipe_ingredients_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/recipes/controllers/link_recipe_ingredients_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/recipes/controllers/link_recipe_ingredients_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/recipes/controllers/link_recipe_ingredients_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/recipes/controllers/link_recipe_ingredients_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'recipes.take_out': {
    methods: ["POST"]
    pattern: '/households/:household/recipes/:id/take-out'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/recipes/controllers/take_out_recipe_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/recipes/controllers/take_out_recipe_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/recipes/controllers/take_out_recipe_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/recipes/controllers/take_out_recipe_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/recipes/controllers/take_out_recipe_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'oauth.authorization.show': {
    methods: ["GET","HEAD"]
    pattern: '/oauth/interaction/:uid'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { uid: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/oauth/controllers/authorize_client_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/oauth/controllers/authorize_client_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/oauth/controllers/authorize_client_controller').default['render']>>>
    }
  }
  'oauth.authorization.approve': {
    methods: ["POST"]
    pattern: '/oauth/interaction/:uid'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { uid: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/oauth/controllers/authorize_client_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/oauth/controllers/authorize_client_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/oauth/controllers/authorize_client_controller').default['execute']>>>
    }
  }
  'oauth.authorization.deny': {
    methods: ["POST"]
    pattern: '/oauth/interaction/:uid/deny'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { uid: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/oauth/controllers/deny_client_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/oauth/controllers/deny_client_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/oauth/controllers/deny_client_controller').default['execute']>>>
    }
  }
  'oauth.error': {
    methods: ["GET","HEAD"]
    pattern: '/connection-error'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/oauth/controllers/connection_error_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/oauth/controllers/connection_error_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/oauth/controllers/connection_error_controller').default['render']>>>
    }
  }
  'welcome.show': {
    methods: ["GET","HEAD"]
    pattern: '/welcome/:step?'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/welcome/controllers/welcome_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/welcome/controllers/welcome_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/welcome/controllers/welcome_controller').default['render']>>>
    }
  }
  'welcome.finish': {
    methods: ["POST"]
    pattern: '/welcome'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/welcome/controllers/finish_welcome_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/welcome/controllers/finish_welcome_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/welcome/controllers/finish_welcome_controller').default['execute']>>>
    }
  }
  'home': {
    methods: ["GET","HEAD"]
    pattern: '/'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/home_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/home_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/home_controller').default['render']>>>
    }
  }
  'features.recipes': {
    methods: ["GET","HEAD"]
    pattern: '/recipe-app'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/recipe_app_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/recipe_app_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/recipe_app_controller').default['render']>>>
    }
  }
  'features.expiry': {
    methods: ["GET","HEAD"]
    pattern: '/expiry-dates'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/expiry_dates_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/expiry_dates_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/expiry_dates_controller').default['render']>>>
    }
  }
  'features.shopping': {
    methods: ["GET","HEAD"]
    pattern: '/shopping-list'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/shopping_list_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/shopping_list_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/shopping_list_controller').default['render']>>>
    }
  }
  'features.prices': {
    methods: ["GET","HEAD"]
    pattern: '/price-tracker'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/price_tracker_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/price_tracker_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/price_tracker_controller').default['render']>>>
    }
  }
  'features.sharing': {
    methods: ["GET","HEAD"]
    pattern: '/household-sharing'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/household_sharing_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/household_sharing_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/household_sharing_controller').default['render']>>>
    }
  }
  'features.assistant': {
    methods: ["GET","HEAD"]
    pattern: '/ai-assistant'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/ai_assistant_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/ai_assistant_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/ai_assistant_controller').default['render']>>>
    }
  }
  'legal.show': {
    methods: ["GET","HEAD"]
    pattern: '/legal'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/legal_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/legal_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/legal_controller').default['render']>>>
    }
  }
  'localized.home': {
    methods: ["GET","HEAD"]
    pattern: '/:locale'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { locale: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/home_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/home_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/home_controller').default['render']>>>
    }
  }
  'localized.features.recipes': {
    methods: ["GET","HEAD"]
    pattern: '/:locale/recipe-app'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { locale: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/recipe_app_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/recipe_app_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/recipe_app_controller').default['render']>>>
    }
  }
  'localized.features.expiry': {
    methods: ["GET","HEAD"]
    pattern: '/:locale/expiry-dates'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { locale: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/expiry_dates_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/expiry_dates_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/expiry_dates_controller').default['render']>>>
    }
  }
  'localized.features.shopping': {
    methods: ["GET","HEAD"]
    pattern: '/:locale/shopping-list'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { locale: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/shopping_list_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/shopping_list_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/shopping_list_controller').default['render']>>>
    }
  }
  'localized.features.prices': {
    methods: ["GET","HEAD"]
    pattern: '/:locale/price-tracker'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { locale: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/price_tracker_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/price_tracker_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/price_tracker_controller').default['render']>>>
    }
  }
  'localized.features.sharing': {
    methods: ["GET","HEAD"]
    pattern: '/:locale/household-sharing'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { locale: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/household_sharing_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/household_sharing_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/household_sharing_controller').default['render']>>>
    }
  }
  'localized.features.assistant': {
    methods: ["GET","HEAD"]
    pattern: '/:locale/ai-assistant'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { locale: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/ai_assistant_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/ai_assistant_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/ai_assistant_controller').default['render']>>>
    }
  }
  'localized.legal.show': {
    methods: ["GET","HEAD"]
    pattern: '/:locale/legal'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { locale: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/legal_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/legal_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/legal_controller').default['render']>>>
    }
  }
  'up': {
    methods: ["GET","HEAD"]
    pattern: '/up'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/liveness_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/liveness_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/liveness_controller').default['execute']>>>
    }
  }
  'health': {
    methods: ["GET","HEAD"]
    pattern: '/health'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/health_checks_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/health_checks_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/health_checks_controller').default['execute']>>>
    }
  }
  'robots': {
    methods: ["GET","HEAD"]
    pattern: '/robots.txt'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/robots_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/robots_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/robots_controller').default['execute']>>>
    }
  }
  'sitemap': {
    methods: ["GET","HEAD"]
    pattern: '/sitemap.xml'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/shared/controllers/sitemap_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/shared/controllers/sitemap_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/shared/controllers/sitemap_controller').default['execute']>>>
    }
  }
  'new_account.create': {
    methods: ["GET","HEAD"]
    pattern: '/signup'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/register_user_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/register_user_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/register_user_controller').default['render']>>>
    }
  }
  'new_account.store': {
    methods: ["POST"]
    pattern: '/signup'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/register_user_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/register_user_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/register_user_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/register_user_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/register_user_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'session.create': {
    methods: ["GET","HEAD"]
    pattern: '/login'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/login_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/login_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/login_controller').default['render']>>>
    }
  }
  'session.store': {
    methods: ["POST"]
    pattern: '/login'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/login_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/login_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/login_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/login_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/login_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'password.forgot': {
    methods: ["GET","HEAD"]
    pattern: '/forgot-password'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/forgot_password_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/forgot_password_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/forgot_password_controller').default['render']>>>
    }
  }
  'password.email': {
    methods: ["POST"]
    pattern: '/forgot-password'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/forgot_password_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/forgot_password_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/forgot_password_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/forgot_password_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/forgot_password_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'password.reset': {
    methods: ["GET","HEAD"]
    pattern: '/reset-password/:token'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/reset_password_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/reset_password_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/reset_password_controller').default['render']>>>
    }
  }
  'password.update': {
    methods: ["POST"]
    pattern: '/reset-password'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/reset_password_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/reset_password_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/reset_password_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/reset_password_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/reset_password_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'google.redirect': {
    methods: ["GET","HEAD"]
    pattern: '/auth/google/redirect'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/google_redirect_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/google_redirect_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/google_redirect_controller').default['execute']>>>
    }
  }
  'google.callback': {
    methods: ["GET","HEAD"]
    pattern: '/auth/google/callback'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/google_callback_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/google_callback_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/google_callback_controller').default['execute']>>>
    }
  }
  'account.email.confirm': {
    methods: ["GET","HEAD"]
    pattern: '/verify-email/:token'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/confirm_email_change_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/confirm_email_change_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/confirm_email_change_controller').default['execute']>>>
    }
  }
  'phone.show': {
    methods: ["GET","HEAD"]
    pattern: '/phone/:token'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/phone_sign_in_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/phone_sign_in_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/phone_sign_in_controller').default['render']>>>
    }
  }
  'phone.sign_in': {
    methods: ["POST"]
    pattern: '/phone/:token'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/phone_sign_in_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/phone_sign_in_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/phone_sign_in_controller').default['execute']>>>
    }
  }
  'verification.notice': {
    methods: ["GET","HEAD"]
    pattern: '/verify-email'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/enter_email_code_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/enter_email_code_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/enter_email_code_controller').default['render']>>>
    }
  }
  'verification.enter': {
    methods: ["POST"]
    pattern: '/verify-email'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/enter_email_code_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/enter_email_code_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/enter_email_code_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/enter_email_code_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/enter_email_code_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'verification.send': {
    methods: ["POST"]
    pattern: '/verify-email/send'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/send_email_code_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/send_email_code_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/send_email_code_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/send_email_code_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/send_email_code_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'session.destroy': {
    methods: ["POST"]
    pattern: '/logout'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/logout_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/logout_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/logout_controller').default['execute']>>>
    }
  }
  'account.show': {
    methods: ["GET","HEAD"]
    pattern: '/account'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/account_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/account_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/account_controller').default['render']>>>
    }
  }
  'account.profile.show': {
    methods: ["GET","HEAD"]
    pattern: '/account/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/update_profile_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/update_profile_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/update_profile_controller').default['render']>>>
    }
  }
  'account.connection.show': {
    methods: ["GET","HEAD"]
    pattern: '/account/connection'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/account_connection_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/account_connection_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/account_connection_controller').default['render']>>>
    }
  }
  'account.devices.show': {
    methods: ["GET","HEAD"]
    pattern: '/account/devices'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/account_devices_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/account_devices_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/account_devices_controller').default['render']>>>
    }
  }
  'account.assistants.show': {
    methods: ["GET","HEAD"]
    pattern: '/account/assistants'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/account_assistants_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/account_assistants_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/account_assistants_controller').default['render']>>>
    }
  }
  'account.profile.update': {
    methods: ["POST"]
    pattern: '/account/profile'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/update_profile_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/update_profile_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/update_profile_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/update_profile_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/update_profile_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.avatar.update': {
    methods: ["PUT"]
    pattern: '/account/avatar'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/choose_avatar_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/choose_avatar_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/choose_avatar_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/choose_avatar_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/choose_avatar_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.email.update': {
    methods: ["POST"]
    pattern: '/account/email'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/request_email_change_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/request_email_change_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/request_email_change_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/request_email_change_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/request_email_change_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.password.update': {
    methods: ["POST"]
    pattern: '/account/password'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/change_password_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/change_password_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/change_password_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/change_password_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/change_password_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.google.store': {
    methods: ["POST"]
    pattern: '/account/google'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/google_link_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/google_link_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/google_link_controller').default['execute']>>>
    }
  }
  'account.google.destroy': {
    methods: ["DELETE"]
    pattern: '/account/google'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/unlink_google_account_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/unlink_google_account_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/unlink_google_account_controller').default['execute']>>>
    }
  }
  'account.devices.destroy_others': {
    methods: ["DELETE"]
    pattern: '/account/devices'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/sign_out_other_devices_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/sign_out_other_devices_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/sign_out_other_devices_controller').default['execute']>>>
    }
  }
  'account.devices.destroy': {
    methods: ["DELETE"]
    pattern: '/account/devices/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/sign_out_device_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/sign_out_device_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/sign_out_device_controller').default['execute']>>>
    }
  }
  'account.phone_code.store': {
    methods: ["POST"]
    pattern: '/account/phone-code'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/create_phone_sign_in_code_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/create_phone_sign_in_code_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/create_phone_sign_in_code_controller').default['execute']>>>
    }
  }
  'account.phone_code.show': {
    methods: ["GET","HEAD"]
    pattern: '/account/phone-code'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/signed_in_phone_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/signed_in_phone_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/signed_in_phone_controller').default['execute']>>>
    }
  }
  'phone.install': {
    methods: ["GET","HEAD"]
    pattern: '/install'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/install_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/install_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/install_controller').default['render']>>>
    }
  }
  'account.destroy': {
    methods: ["DELETE"]
    pattern: '/account'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/identity/controllers/delete_account_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/identity/controllers/delete_account_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/delete_account_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/delete_account_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/delete_account_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.oauth_connections.destroy': {
    methods: ["DELETE"]
    pattern: '/account/oauth-connections/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/identity/controllers/revoke_oauth_connection_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/identity/controllers/revoke_oauth_connection_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/identity/controllers/revoke_oauth_connection_controller').default['execute']>>>
    }
  }
  'households.section': {
    methods: ["GET","HEAD"]
    pattern: '/:section'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { section: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/open_section_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/open_section_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/open_section_controller').default['execute']>>>
    }
  }
  'households.show': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/household_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/household_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/household_controller').default['render']>>>
    }
  }
  'households.members.show': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/members'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/household_members_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/household_members_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/household_members_controller').default['render']>>>
    }
  }
  'households.dates.show': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/dates'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/household_dates_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/household_dates_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/household_dates_controller').default['render']>>>
    }
  }
  'households.prices.show': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/prices'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/household_prices_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/household_prices_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/household_prices_controller').default['render']>>>
    }
  }
  'households.notifications.show': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/notifications'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/household_notifications_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/household_notifications_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/household_notifications_controller').default['render']>>>
    }
  }
  'households.update': {
    methods: ["PUT"]
    pattern: '/households/:household'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/households/controllers/rename_household_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/households/controllers/rename_household_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/rename_household_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/rename_household_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/rename_household_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'households.invitations.store': {
    methods: ["POST"]
    pattern: '/households/:household/invitations'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/households/controllers/invite_by_email_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/households/controllers/invite_by_email_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/invite_by_email_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/invite_by_email_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/invite_by_email_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'households.invitation_links.store': {
    methods: ["POST"]
    pattern: '/households/:household/invitation-links'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/create_invitation_link_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/create_invitation_link_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/create_invitation_link_controller').default['execute']>>>
    }
  }
  'households.invitations.destroy': {
    methods: ["DELETE"]
    pattern: '/households/:household/invitations/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/cancel_invitation_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/cancel_invitation_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/cancel_invitation_controller').default['execute']>>>
    }
  }
  'households.members.destroy': {
    methods: ["DELETE"]
    pattern: '/households/:household/members/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/remove_member_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/remove_member_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/remove_member_controller').default['execute']>>>
    }
  }
  'households.membership.destroy': {
    methods: ["DELETE"]
    pattern: '/households/:household/membership'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/leave_household_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/leave_household_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/leave_household_controller').default['execute']>>>
    }
  }
  'invitations.show': {
    methods: ["GET","HEAD"]
    pattern: '/invitations/:token'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/invitation_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/invitation_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/invitation_controller').default['render']>>>
    }
  }
  'invitations.accept': {
    methods: ["POST"]
    pattern: '/invitations/:token'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/join_household_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/join_household_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/join_household_controller').default['execute']>>>
    }
  }
  'account.invitations.accept': {
    methods: ["POST"]
    pattern: '/account/invitations/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/join_household_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/join_household_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/join_household_controller').default['execute']>>>
    }
  }
  'account.invitations.destroy': {
    methods: ["DELETE"]
    pattern: '/account/invitations/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/households/controllers/decline_invitation_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/households/controllers/decline_invitation_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/households/controllers/decline_invitation_controller').default['execute']>>>
    }
  }
  'inventory.index': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/inventory'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/inventory_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/inventory_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/inventory_controller').default['render']>>>
    }
  }
  'inventory.store': {
    methods: ["POST"]
    pattern: '/households/:household/inventory'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/add_ingredient_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/add_ingredient_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/add_ingredient_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/add_ingredient_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/add_ingredient_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'inventory.filing': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/inventory/filing'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#app/inventory/controllers/filed_product_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/filed_product_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/filed_product_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/filed_product_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'inventory.update': {
    methods: ["PATCH"]
    pattern: '/households/:household/inventory/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/update_ingredient_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/update_ingredient_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_ingredient_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_ingredient_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_ingredient_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'inventory.destroy': {
    methods: ["DELETE"]
    pattern: '/households/:household/inventory/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_ingredient_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_ingredient_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_ingredient_controller').default['execute']>>>
    }
  }
  'inventory.batches.store': {
    methods: ["POST"]
    pattern: '/households/:household/inventory/:id/batches'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/add_ingredient_batch_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/add_ingredient_batch_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/add_ingredient_batch_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/add_ingredient_batch_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/add_ingredient_batch_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'inventory.batches.restore': {
    methods: ["POST"]
    pattern: '/households/:household/inventory/:id/batches/restore'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/restore_ingredient_batch_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/restore_ingredient_batch_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/restore_ingredient_batch_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/restore_ingredient_batch_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/restore_ingredient_batch_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'inventory.batches.update': {
    methods: ["PATCH"]
    pattern: '/households/:household/inventory/:id/batches/:batchId'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/update_ingredient_batch_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue; batchId: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/update_ingredient_batch_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_ingredient_batch_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_ingredient_batch_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_ingredient_batch_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'inventory.batches.adjust': {
    methods: ["POST"]
    pattern: '/households/:household/inventory/:id/batches/:batchId/adjust'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/adjust_ingredient_batch_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue; batchId: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/adjust_ingredient_batch_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/adjust_ingredient_batch_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/adjust_ingredient_batch_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/adjust_ingredient_batch_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'inventory.batches.destroy': {
    methods: ["DELETE"]
    pattern: '/households/:household/inventory/:id/batches/:batchId'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue; batchId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_ingredient_batch_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_ingredient_batch_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_ingredient_batch_controller').default['execute']>>>
    }
  }
  'inventory.settings.update': {
    methods: ["PUT"]
    pattern: '/households/:household/inventory-settings'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/update_inventory_settings_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/update_inventory_settings_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_inventory_settings_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_inventory_settings_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_inventory_settings_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'expiry_warnings.update': {
    methods: ["PUT"]
    pattern: '/households/:household/expiry-warnings'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/update_expiry_warnings_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/update_expiry_warnings_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_expiry_warnings_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_expiry_warnings_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_expiry_warnings_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'shopping.index': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/shopping'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/shopping_list_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/shopping_list_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/shopping_list_controller').default['render']>>>
    }
  }
  'shopping.store': {
    methods: ["POST"]
    pattern: '/households/:household/shopping'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/add_shopping_item_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/add_shopping_item_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/add_shopping_item_controller').default['execute']>>>
    }
  }
  'shopping.purchases.store': {
    methods: ["POST"]
    pattern: '/households/:household/shopping/purchases'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/store_purchases_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/store_purchases_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/store_purchases_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/store_purchases_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/store_purchases_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'shopping.restore': {
    methods: ["POST"]
    pattern: '/households/:household/shopping/restore'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/restore_shopping_item_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/restore_shopping_item_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/restore_shopping_item_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/restore_shopping_item_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/restore_shopping_item_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'shopping.update': {
    methods: ["PATCH"]
    pattern: '/households/:household/shopping/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/update_shopping_item_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/update_shopping_item_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_shopping_item_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_shopping_item_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/update_shopping_item_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'shopping.move': {
    methods: ["PUT"]
    pattern: '/households/:household/shopping/:id/place'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/move_shopping_item_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/move_shopping_item_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/move_shopping_item_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/move_shopping_item_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/move_shopping_item_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'shopping.destroy': {
    methods: ["DELETE"]
    pattern: '/households/:household/shopping/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_shopping_item_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_shopping_item_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_shopping_item_controller').default['execute']>>>
    }
  }
  'prices.show': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/shopping/prices'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#app/inventory/controllers/price_history_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/price_history_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/price_history_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/price_history_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'spending.show': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/shopping/spending'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/month_spending_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/month_spending_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/month_spending_controller').default['render']>>>
    }
  }
  'spending.year': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/shopping/spending/year'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/year_spending_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/year_spending_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/year_spending_controller').default['render']>>>
    }
  }
  'receipts.read': {
    methods: ["POST"]
    pattern: '/households/:household/shopping/receipts'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/read_receipt_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/read_receipt_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/read_receipt_controller').default['execute']>>>
    }
  }
  'receipts.show': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/shopping/receipts/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/receipt_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/receipt_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/receipt_controller').default['render']>>>
    }
  }
  'receipts.store': {
    methods: ["POST"]
    pattern: '/households/:household/shopping/receipts/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/store_receipt_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/store_receipt_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/store_receipt_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/store_receipt_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/store_receipt_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'receipts.destroy': {
    methods: ["DELETE"]
    pattern: '/households/:household/shopping/receipts/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/discard_receipt_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/discard_receipt_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/discard_receipt_controller').default['execute']>>>
    }
  }
  'purchases.products': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/shopping/products'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/purchased_products_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/purchased_products_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/purchased_products_controller').default['render']>>>
    }
  }
  'purchases.index': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/shopping/purchases'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/shopping_trips_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/shopping_trips_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/shopping_trips_controller').default['render']>>>
    }
  }
  'purchases.show': {
    methods: ["GET","HEAD"]
    pattern: '/households/:household/shopping/purchases/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/shopping_trip_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/shopping_trip_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/shopping_trip_controller').default['render']>>>
    }
  }
  'purchases.payment.update': {
    methods: ["PUT"]
    pattern: '/households/:household/shopping/purchases/:id/payment'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/save_trip_payment_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/save_trip_payment_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/save_trip_payment_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/save_trip_payment_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/save_trip_payment_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'purchases.items.store': {
    methods: ["POST"]
    pattern: '/households/:household/shopping/purchases/:id/items/:itemId'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/store_trip_item_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue; itemId: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/store_trip_item_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/store_trip_item_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/store_trip_item_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/store_trip_item_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'purchases.destroy': {
    methods: ["DELETE"]
    pattern: '/households/:household/shopping/purchases/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/inventory/controllers/remove_shopping_trip_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/inventory/controllers/remove_shopping_trip_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_shopping_trip_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_shopping_trip_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/inventory/controllers/remove_shopping_trip_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'cooking.start': {
    methods: ["POST"]
    pattern: '/households/:household/recipes/:id/cook'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/cooking/controllers/start_cooking_session_controller').default)['validator']>>
      paramsTuple: [ParamValue, ParamValue]
      params: { household: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/cooking/controllers/start_cooking_session_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/cooking/controllers/start_cooking_session_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/cooking/controllers/start_cooking_session_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/cooking/controllers/start_cooking_session_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'cooking.join': {
    methods: ["GET","HEAD"]
    pattern: '/cook/join'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/cooking/controllers/join_cooking_session_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/cooking/controllers/join_cooking_session_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/cooking/controllers/join_cooking_session_controller').default['render']>>>
    }
  }
  'cooking.demo': {
    methods: ["GET","HEAD"]
    pattern: '/cook/demo'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_demo_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_demo_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_demo_controller').default['render']>>>
    }
  }
  'cooking.demo.store': {
    methods: ["POST"]
    pattern: '/cook/demo'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/cooking/controllers/cooking_demo_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/cooking/controllers/cooking_demo_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_demo_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_demo_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_demo_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'cooking.join.store': {
    methods: ["POST"]
    pattern: '/cook/join'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/cooking/controllers/join_cooking_session_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/cooking/controllers/join_cooking_session_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/cooking/controllers/join_cooking_session_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/cooking/controllers/join_cooking_session_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/cooking/controllers/join_cooking_session_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'cooking.show': {
    methods: ["GET","HEAD"]
    pattern: '/cook/:code'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { code: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_session_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_session_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_session_controller').default['render']>>>
    }
  }
  'cooking.state': {
    methods: ["GET","HEAD"]
    pattern: '/cook/:code/state'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { code: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_session_state_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_session_state_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/cooking/controllers/cooking_session_state_controller').default['execute']>>>
    }
  }
  'cooking.state.update': {
    methods: ["PATCH"]
    pattern: '/cook/:code/state'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/cooking/controllers/update_cooking_session_state_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { code: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/cooking/controllers/update_cooking_session_state_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/cooking/controllers/update_cooking_session_state_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/cooking/controllers/update_cooking_session_state_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/cooking/controllers/update_cooking_session_state_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'cooking.take_out': {
    methods: ["POST"]
    pattern: '/cook/:code/take-out'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/cooking/controllers/take_out_cooked_recipe_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { code: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/cooking/controllers/take_out_cooked_recipe_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/cooking/controllers/take_out_cooked_recipe_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/cooking/controllers/take_out_cooked_recipe_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/cooking/controllers/take_out_cooked_recipe_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.notifications.show': {
    methods: ["GET","HEAD"]
    pattern: '/account/notifications'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/notifications/controllers/update_notification_settings_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/notifications/controllers/update_notification_settings_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/notifications/controllers/update_notification_settings_controller').default['render']>>>
    }
  }
  'account.notifications.update': {
    methods: ["PUT"]
    pattern: '/account/notifications'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/notifications/controllers/update_notification_settings_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/notifications/controllers/update_notification_settings_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/notifications/controllers/update_notification_settings_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/notifications/controllers/update_notification_settings_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/notifications/controllers/update_notification_settings_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.notifications.households.update': {
    methods: ["PUT"]
    pattern: '/account/notifications/households/:household'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/notifications/controllers/follow_household_alerts_controller').default)['validator']>>
      paramsTuple: [ParamValue]
      params: { household: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#app/notifications/controllers/follow_household_alerts_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/notifications/controllers/follow_household_alerts_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/notifications/controllers/follow_household_alerts_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/notifications/controllers/follow_household_alerts_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.notifications.read': {
    methods: ["PUT"]
    pattern: '/account/notifications/read'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/notifications/controllers/mark_notifications_read_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/notifications/controllers/mark_notifications_read_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/notifications/controllers/mark_notifications_read_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/notifications/controllers/mark_notifications_read_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/notifications/controllers/mark_notifications_read_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.push_devices.store': {
    methods: ["POST"]
    pattern: '/account/push-devices'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/notifications/controllers/add_push_device_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/notifications/controllers/add_push_device_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/notifications/controllers/add_push_device_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/notifications/controllers/add_push_device_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/notifications/controllers/add_push_device_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.push_devices.resume': {
    methods: ["PUT"]
    pattern: '/account/push-devices'
    types: {
      body: ExtractBody<InferInput<(typeof import('#app/notifications/controllers/resume_push_device_controller').default)['validator']>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#app/notifications/controllers/resume_push_device_controller').default)['validator']>>
      response: ExtractResponse<Awaited<ReturnType<import('#app/notifications/controllers/resume_push_device_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/notifications/controllers/resume_push_device_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/notifications/controllers/resume_push_device_controller').default['execute']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.push_devices.destroy': {
    methods: ["DELETE"]
    pattern: '/account/push-devices/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/notifications/controllers/remove_push_device_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/notifications/controllers/remove_push_device_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/notifications/controllers/remove_push_device_controller').default['execute']>>>
    }
  }
  'account.push_devices.test': {
    methods: ["POST"]
    pattern: '/account/push-devices/:id/test'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/notifications/controllers/send_test_push_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/notifications/controllers/send_test_push_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/notifications/controllers/send_test_push_controller').default['execute']>>>
    }
  }
  'notifications.unsubscribe.show': {
    methods: ["GET","HEAD"]
    pattern: '/notifications/unsubscribe/:token'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/notifications/controllers/unsubscribe_controller').default['render']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/notifications/controllers/unsubscribe_controller').default['render']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/notifications/controllers/unsubscribe_controller').default['render']>>>
    }
  }
  'notifications.unsubscribe': {
    methods: ["POST"]
    pattern: '/notifications/unsubscribe/:token'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/notifications/controllers/unsubscribe_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/notifications/controllers/unsubscribe_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/notifications/controllers/unsubscribe_controller').default['execute']>>>
    }
  }
  'mcp': {
    methods: ["POST","GET","DELETE"]
    pattern: '/mcp'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/mcp/controllers/mcp_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/mcp/controllers/mcp_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/mcp/controllers/mcp_controller').default['execute']>>>
    }
  }
  'mcp.protected_resource': {
    methods: ["GET","HEAD"]
    pattern: '/.well-known/oauth-protected-resource/mcp'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/mcp/controllers/protected_resource_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/mcp/controllers/protected_resource_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/mcp/controllers/protected_resource_controller').default['execute']>>>
    }
  }
  'mcp.protected_resource.root': {
    methods: ["GET","HEAD"]
    pattern: '/.well-known/oauth-protected-resource'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#app/mcp/controllers/protected_resource_controller').default['execute']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#app/mcp/controllers/protected_resource_controller').default['execute']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#app/mcp/controllers/protected_resource_controller').default['execute']>>>
    }
  }
}

export namespace Route {
  export type Request<Name extends keyof typeof routes> = RouteWithRegistry.Request<typeof routes, Name>
  export type Response<Name extends keyof typeof routes> = RouteWithRegistry.Response<typeof routes, Name>
  export type Params<Name extends keyof typeof routes> = RouteWithRegistry.Params<typeof routes, Name>
  export type Body<Name extends keyof typeof routes> = RouteWithRegistry.Body<typeof routes, Name>
  export type Query<Name extends keyof typeof routes> = RouteWithRegistry.Query<typeof routes, Name>
  export type Error<Name extends keyof typeof routes> = RouteWithRegistry.Error<typeof routes, Name>
}

export namespace Path {
  export type Request<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Request<typeof routes, M, P>
  export type Response<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Response<typeof routes, M, P>
  export type Params<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Params<typeof routes, M, P>
  export type Body<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Body<typeof routes, M, P>
  export type Query<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Query<typeof routes, M, P>
  export type Error<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Error<typeof routes, M, P>
}
