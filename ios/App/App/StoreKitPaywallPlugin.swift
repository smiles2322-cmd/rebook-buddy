import Foundation
import Capacitor
import StoreKit

@objc(StoreKitPaywallPlugin)
public class StoreKitPaywallPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "StoreKitPaywallPlugin"
    public let jsName = "StoreKitPaywall"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getProduct", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "checkEntitlement", returnType: CAPPluginReturnPromise)
    ]

    private var updatesTask: Task<Void, Never>?

    @objc override public func load() {
        updatesTask = Task.detached(priority: .background) { [weak self] in
            for await verificationResult in Transaction.updates {
                guard case .verified(let transaction) = verificationResult else {
                    continue
                }
                await transaction.finish()
                let isRevoked = transaction.revocationDate != nil
                self?.notifyListeners("entitlementChanged", data: [
                    "productId": transaction.productID,
                    "unlocked": !isRevoked
                ])
            }
        }
    }

    deinit {
        updatesTask?.cancel()
    }

    @objc func getProduct(_ call: CAPPluginCall) {
        guard let productId = call.getString("productId"), !productId.isEmpty else {
            call.reject("Missing productId")
            return
        }

        Task {
            do {
                let products = try await Product.products(for: [productId])
                guard let product = products.first else {
                    call.resolve([
                        "productId": productId,
                        "available": false,
                        "displayName": "Rebook Buddy Pro",
                        "description": "Optional one-time unlock: extra call scripts, a shareable trip summary, and a private confirmation-code note.",
                        "displayPrice": "$3.99",
                        "price": 3.99,
                        "currencyCode": "USD"
                    ])
                    return
                }

                let priceNumber = NSDecimalNumber(decimal: product.price).doubleValue
                call.resolve([
                    "productId": product.id,
                    "available": true,
                    "displayName": product.displayName,
                    "description": product.description,
                    "displayPrice": product.displayPrice,
                    "price": priceNumber,
                    "currencyCode": product.priceFormatStyle.currencyCode
                ])
            } catch {
                call.reject("Unable to load App Store product: \(error.localizedDescription)")
            }
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        guard let productId = call.getString("productId"), !productId.isEmpty else {
            call.reject("Missing productId")
            return
        }

        Task {
            do {
                let products = try await Product.products(for: [productId])
                guard let product = products.first else {
                    call.reject("This purchase is not yet available from the App Store. Please try again in a moment.")
                    return
                }

                let result = try await product.purchase()
                switch result {
                case .success(let verification):
                    switch verification {
                    case .verified(let transaction):
                        await transaction.finish()
                        call.resolve([
                            "unlocked": true,
                            "status": "purchased",
                            "productId": transaction.productID,
                            "transactionId": String(transaction.id)
                        ])
                    case .unverified(_, let error):
                        call.reject("Purchase verification failed: \(error.localizedDescription)")
                    }
                case .userCancelled:
                    call.resolve([
                        "unlocked": false,
                        "status": "cancelled",
                        "productId": productId
                    ])
                case .pending:
                    call.resolve([
                        "unlocked": false,
                        "status": "pending",
                        "productId": productId
                    ])
                @unknown default:
                    call.resolve([
                        "unlocked": false,
                        "status": "unknown",
                        "productId": productId
                    ])
                }
            } catch {
                call.reject("Purchase failed: \(error.localizedDescription)")
            }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        guard let productId = call.getString("productId"), !productId.isEmpty else {
            call.reject("Missing productId")
            return
        }

        Task {
            do {
                try await AppStore.sync()
                let unlocked = await hasActiveEntitlement(for: productId)
                call.resolve([
                    "unlocked": unlocked,
                    "status": unlocked ? "restored" : "not_found",
                    "productId": productId
                ])
            } catch {
                call.reject("Restore failed: \(error.localizedDescription)")
            }
        }
    }

    @objc func checkEntitlement(_ call: CAPPluginCall) {
        guard let productId = call.getString("productId"), !productId.isEmpty else {
            call.reject("Missing productId")
            return
        }

        Task {
            let unlocked = await hasActiveEntitlement(for: productId)
            call.resolve([
                "unlocked": unlocked,
                "productId": productId
            ])
        }
    }

    private func hasActiveEntitlement(for productId: String) async -> Bool {
        for await result in Transaction.currentEntitlements {
            guard case .verified(let transaction) = result else {
                continue
            }
            if transaction.productID == productId && transaction.revocationDate == nil {
                return true
            }
        }
        return false
    }
}
