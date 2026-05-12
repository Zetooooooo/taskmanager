# Telepítési útmutató — Kubernetes & ArgoCD

> Lokális Kubernetes klaszteren történő telepítés lépései.  
> Eszközök: **minikube** · **Helm** · **ArgoCD**

---

## Tartalomjegyzék

1. [Előfeltételek](#1-előfeltételek)
2. [Minikube klaszter indítása](#2-minikube-klaszter-indítása)
3. [GitHub Container Registry hozzáférés](#3-github-container-registry-hozzáférés)
4. [MongoDB telepítése Helm-mel](#4-mongodb-telepítése-helm-mel)
5. [ArgoCD telepítése](#5-argocd-telepítése)
6. [TaskManager telepítése ArgoCD-vel](#6-taskmanager-telepítése-argocd-vel)
7. [Az alkalmazás elérése](#7-az-alkalmazás-elérése)
8. [Frissítés és CD workflow](#8-frissítés-és-cd-workflow)
9. [Hibaelhárítás](#9-hibaelhárítás)

---

## 1. Előfeltételek

Telepítsd az alábbi eszközöket:

| Eszköz | Telepítés |
|--------|-----------|
| [Docker](https://docs.docker.com/get-docker/) | Szükséges a minikube-hoz |
| [minikube](https://minikube.sigs.k8s.io/docs/start/) | `brew install minikube` |
| [kubectl](https://kubernetes.io/docs/tasks/tools/) | `brew install kubectl` |
| [Helm](https://helm.sh/docs/intro/install/) | `brew install helm` |

> **Windows felhasználóknak:** a `brew` helyett használj [Chocolatey](https://chocolatey.org/)-t: `choco install minikube kubernetes-cli helm`

---

## 2. Minikube klaszter indítása

```bash
# Klaszter indítása elegendő erőforrással
minikube start --cpus=4 --memory=4096 --driver=docker

# NGINX Ingress Controller engedélyezése
minikube addons enable ingress

# Ellenőrzés
kubectl get nodes
# NAME       STATUS   ROLES           AGE   VERSION
# minikube   Ready    control-plane   ...   v1.x.x
```

---

## 3. GitHub Container Registry hozzáférés

A CI pipeline által feltöltött image-ek a `ghcr.io`-n vannak. Hozz létre egy Personal Access Token-t, hogy a klaszter le tudja tölteni őket.

**Token létrehozása:**
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Hozz létre egy tokent `read:packages` jogosultsággal
3. Mentsd el a tokent

**Secret létrehozása a klaszterben:**

```bash
# Namespace létrehozása
kubectl create namespace taskmanager

# Registry secret (cseréld ki az adatokat!)
kubectl create secret docker-registry ghcr-secret \
  --docker-server=ghcr.io \
  --docker-username=GITHUB_USERNAME \
  --docker-password=GITHUB_TOKEN \
  --docker-email=EMAIL \
  -n taskmanager
```

> **Fontos:** Cseréld le a `GITHUB_USERNAME`, `GITHUB_TOKEN` és `EMAIL` értékeket a saját adataidra!

---

## 4. MongoDB telepítése Helm-mel

```bash
# Bitnami Helm repo hozzáadása
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update

# MongoDB telepítése a megadott értékekkel
helm install mongo bitnami/mongodb \
  --namespace taskmanager \
  --create-namespace \
  -f k8s/mongodb-values.yaml

# Ellenőrzés (várj amíg Running lesz)
kubectl get pods -n taskmanager -w
# NAME                     READY   STATUS    RESTARTS
# mongo-...                1/1     Running   0
```

---

## 5. ArgoCD telepítése

Az ArgoCD-t manuálisan telepítjük egyszer, utána minden más automatikusan történik.

```bash
# ArgoCD namespace és telepítés
kubectl create namespace argocd

kubectl apply -n argocd \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Várd meg amíg minden pod fut
kubectl wait --for=condition=available deployment \
  --all -n argocd --timeout=120s

# Admin jelszó lekérése
kubectl -n argocd get secret argocd-initial-admin-secret \
  -o jsonpath="{.data.password}" | base64 -d
# Mentsd el ezt a jelszót!
```

**ArgoCD UI megnyitása:**

```bash
# Port-forward az ArgoCD szerver felé
kubectl port-forward svc/argocd-server -n argocd 8080:443

# Nyisd meg: https://localhost:8080
# Felhasználónév: admin
# Jelszó: (a fenti paranccsal kapott érték)
```

---

## 6. TaskManager telepítése ArgoCD-vel

```bash
# 1. Módosítsd a repo URL-t az application.yaml-ban
#    Nyisd meg: argocd/application.yaml
#    Cseréld ki: GITHUB_USERNAME → saját GitHub felhasználóneved

# 2. Módosítsd az image neveket a k8s fájlokban
#    Nyisd meg: k8s/base/*.yaml és k8s/overlays/local/kustomization.yaml
#    Cseréld ki: GITHUB_USERNAME → saját GitHub felhasználóneved

# 3. Commitold és pushold a változásokat
git add .
git commit -m "chore: set github username in k8s manifests"
git push origin main

# 4. Telepítsd az ArgoCD Application-t
kubectl apply -f argocd/application.yaml

# 5. Ellenőrzés
kubectl get application -n argocd
# NAME          SYNC STATUS   HEALTH STATUS
# taskmanager   Synced        Healthy
```

**Az ArgoCD UI-ban** (https://localhost:8080) láthatod a teljes deployment állapotát — minden pod, service és deployment vizuálisan megjelenik.

---

## 7. Az alkalmazás elérése

### Hosts fájl beállítása

```bash
# Minikube IP lekérése
minikube ip
# pl: 192.168.49.2

# Hosts fájl szerkesztése (admin jogok kellenek)
# Linux/macOS:
sudo echo "192.168.49.2  taskmanager.local" >> /etc/hosts

# Windows (PowerShell adminként):
# Add-Content C:\Windows\System32\drivers\etc\hosts "192.168.49.2  taskmanager.local"
```

### Elérési pontok

| Szolgáltatás | URL |
|-------------|-----|
| **Frontend** | http://taskmanager.local |
| **Task Service API** | http://taskmanager.local/api/tasks-service/api/tasks |
| **User Service API** | http://taskmanager.local/api/user-service/api/users |
| **MCP Server** | http://taskmanager.local/api/mcp/mcp |
| **ArgoCD UI** | https://localhost:8080 *(port-forward szükséges)* |

### Podok és szolgáltatások ellenőrzése

```bash
kubectl get all -n taskmanager
# NAME                               READY   STATUS    RESTARTS
# pod/frontend-xxx                   1/1     Running   0
# pod/task-service-xxx               1/1     Running   0
# pod/user-service-xxx               1/1     Running   0
# pod/mcp-server-xxx                 1/1     Running   0
# pod/mongo-xxx                      1/1     Running   0
```

---

## 8. Frissítés és CD workflow

A CI/CD pipeline teljesen automatikus: a `main` ágra való push után:

```
git push → main
  └── GitHub Actions CI
        ├── Docker image build
        └── Push → ghcr.io (új :latest tag)
              └── ArgoCD (3 percenként szinkronizál)
                    └── Automatikus redeploy a klaszteren
```

**Manuális szinkronizálás** (ha nem akarsz 3 percet várni):

```bash
# ArgoCD CLI-vel (opcionális telepítés: brew install argocd)
argocd app sync taskmanager

# Vagy az ArgoCD UI-ban kattints a "Sync" gombra
```

---

## 9. Hibaelhárítás

**Pod nem indul (`ImagePullBackOff`)**

```bash
# Ellenőrizd az image nevet
kubectl describe pod <pod-neve> -n taskmanager

# Ellenőrizd, hogy a ghcr-secret megvan-e
kubectl get secret ghcr-secret -n taskmanager
```

**ArgoCD `OutOfSync` állapot**

```bash
# Nézd meg mi a különbség
kubectl get application taskmanager -n argocd -o yaml

# Kényszer-szinkronizálás
kubectl patch application taskmanager -n argocd \
  --type merge -p '{"operation":{"sync":{}}}'
```

**MongoDB nem érhető el**

```bash
# Ellenőrizd a service nevét
kubectl get svc -n taskmanager | grep mongo

# A service névnek "mongo"-nak kell lennie
# (ez a mongodb-values.yaml-ban van beállítva: service.nameOverride: mongo)
```

**Minikube leállítása / újraindítása**

```bash
# Leállítás (adatok megmaradnak)
minikube stop

# Újraindítás
minikube start

# Teljes törlés
minikube delete
```
