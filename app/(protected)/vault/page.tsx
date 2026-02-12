import { fetchVaultActions } from "@/app/actions/dashboard"
import { VaultList } from "@/components/custom/VaultList"

export default async function VaultPage() {
    const actions = await fetchVaultActions()

    return (
        <div className="min-h-screen bg-secondary/30 p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-bold">Your Vault</h1>
                    <p className="text-muted-foreground mt-2">
                        Relive your best moments and favorite actions.
                    </p>
                </div>

                <VaultList actions={actions} />
            </div>
        </div>
    )
}
