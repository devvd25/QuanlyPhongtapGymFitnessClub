# Stage 1: Build & Publish bang .NET 10 SDK
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy csproj va restore dependencies truoc de toi uu Docker layer cache
COPY ["QuanlyPhongtapGymFitnessClub.csproj", "./"]
RUN dotnet restore "QuanlyPhongtapGymFitnessClub.csproj"

# Copy toan bo source code va publish ban Release
COPY . .
RUN dotnet publish "QuanlyPhongtapGymFitnessClub.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Stage 2: Runtime image nhe hon voi ASP.NET Core 10 Runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "QuanlyPhongtapGymFitnessClub.dll"]
