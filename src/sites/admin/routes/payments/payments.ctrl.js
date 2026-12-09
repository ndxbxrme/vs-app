import './payments.styl';

angular.module('vs-admin')
.directive('adminPayments', function($http) {
  return {
    template: require('./payments.html').default,
    scope: {},
    link: function(scope) {
      scope.allPayments = [];
      scope.payments = [];
      scope.filters = {
        purpose: '',
        status: 'all'
      };
      scope.paymentPurposes = [];
      scope.nextCursor = null;
      scope.loading = false;
      scope.error = null;
      scope.loadPayments = function(cursor) {
        const siteName = 'main';
        const endpoint = 'stripe-payments';
        const config = {
          headers: {
            Authorization: 'Bearer ' + $http.sites[siteName].token
          }
        };
        if (cursor) {
          config.params = {
            starting_after: cursor
          };
        }
        scope.loading = true;
        scope.error = null;
        return $http.get($http.sites[siteName].url + '/api/' + endpoint, config).then(function(response) {
          const result = response.data;
          const responsePayments = result.data || [];
          responsePayments.forEach(function(payment) {
            payment.expanded = false;
          });
          if (!cursor && responsePayments.length) {
            responsePayments[0].expanded = true;
          }
          scope.allPayments = cursor ? scope.allPayments.concat(responsePayments) : responsePayments;
          scope.nextCursor = result.next_cursor;
          responsePayments.forEach(function(payment) {
            const purpose = scope.getMetadataPurpose(payment);
            if (purpose && scope.paymentPurposes.indexOf(purpose) === -1) {
              scope.paymentPurposes.push(purpose);
            }
          });
          scope.paymentPurposes.sort();
          scope.applyFilters();
        }).catch(function() {
          scope.error = cursor ? 'Unable to load more payments' : 'Unable to load payments';
        }).finally(function() {
          scope.loading = false;
        });
      };
      scope.formatAmount = function(amount) {
        return (amount / 100).toLocaleString('en-GB', {
          style: 'currency',
          currency: 'GBP'
        });
      };
      scope.getPaymentPurpose = function(payment) {
        const metadataPurpose = scope.getMetadataPurpose(payment);
        if (metadataPurpose) {
          return metadataPurpose;
        }
        if (scope.getStatusClass(payment.status) === 'unsuccessful') {
          return '';
        }
        return payment.description || 'Card payment';
      };
      scope.getMetadataPurpose = function(payment) {
        const metadata = payment.metadata || {};
        return metadata['Payment For'] || metadata.paymentPurpose || '';
      };
      scope.getCustomerName = function(payment) {
        const metadata = payment.metadata || {};
        return metadata['Customer Name'] || payment.customerName || 'Unknown customer';
      };
      scope.getPropertyAddress = function(payment) {
        const metadata = payment.metadata || {};
        return metadata['VitalSpace Property Address'] || metadata['VitalSpace Property Address (EPC)'] || metadata.propertyAddress || '';
      };
      scope.matchesActiveFilters = function(payment) {
        if (
          scope.filters.status === 'successful' &&
          payment.status !== 'succeeded'
        ) {
          return false;
        }
        if (
          scope.filters.status === 'failed' &&
          payment.status === 'succeeded'
        ) {
          return false;
        }
        return !scope.filters.purpose || scope.getMetadataPurpose(payment) === scope.filters.purpose;
      };
      scope.formatStatus = function(status) {
        const statuses = {
          succeeded: 'Payment successful',
          processing: 'Payment processing',
          requires_payment_method: 'Payment unsuccessful',
          requires_action: 'Action required',
          canceled: 'Payment cancelled'
        };
        return statuses[status] || status.replace(/_/g, ' ');
      };
      scope.getStatusClass = function(status) {
        if (status === 'succeeded') {
          return 'successful';
        }
        if (status === 'processing') {
          return 'processing';
        }
        return 'unsuccessful';
      };
      scope.getCardBrandKey = function(brand) {
        const brandKey = (brand || '').toLowerCase();
        const aliases = {
          american_express: 'amex',
          diners: 'diners_club'
        };

        return aliases[brandKey] || brandKey || 'generic';
      };
      scope.getCardBrandIcon = function(brand) {
        const icons = {
          visa: 'fa-brands fa-cc-visa',
          mastercard: 'fa-brands fa-cc-mastercard',
          amex: 'fa-brands fa-cc-amex',
          discover: 'fa-brands fa-cc-discover',
          diners_club: 'fa-brands fa-cc-diners-club',
          jcb: 'fa-brands fa-cc-jcb'
        };
        return icons[scope.getCardBrandKey(brand)] || 'fa-light fa-credit-card';
      };
      scope.togglePayment = function(payment) {
        const expanded = !payment.expanded;
        scope.payments.forEach(function(item) {
          item.expanded = false;
        });
        payment.expanded = expanded;
      };
      scope.applyFilters = function() {
        scope.payments = scope.allPayments.filter(scope.matchesActiveFilters);
      };
      scope.setStatusFilter = function(status) {
        if (scope.filters.status === status) {
          return;
        }
        scope.filters.status = status;
        scope.applyFilters();
      };
      scope.loadPayments();
    }
  };
});
